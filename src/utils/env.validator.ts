import { logger } from './logger'

/**
 * Resultado de la validación de una variable de entorno
 */
interface ValidationResult {
    valid: boolean
    errors: string[]
    warnings: string[]
}

/**
 * Configuración de validación para una variable
 */
interface EnvVarConfig {
    name: string
    required: boolean
    defaultValue?: string
    validator?: (value: string) => boolean
    errorMessage?: string
}

/**
 * Validador de variables de entorno
 * Asegura que todas las configuraciones necesarias estén presentes y sean válidas
 */
export class EnvValidator {
    private errors: string[] = []
    private warnings: string[] = []

    /**
     * Valida una variable de entorno individual
     */
    private validateVar(config: EnvVarConfig): void {
        const value = process.env[config.name]

        // Verificar si es requerida
        if (config.required && !value) {
            this.errors.push(config.errorMessage || `${config.name} is required but not set`)
            return
        }

        // Si no es requerida y no está presente, usar valor por defecto
        if (!value && config.defaultValue !== undefined) {
            process.env[config.name] = config.defaultValue
            this.warnings.push(`${config.name} not set, using default: ${config.defaultValue}`)
            return
        }

        // Ejecutar validador personalizado si existe
        if (value && config.validator && !config.validator(value)) {
            this.errors.push(config.errorMessage || `${config.name} has an invalid value: ${value}`)
        }
    }

    /**
     * Valida que un valor sea un número válido
     */
    private isValidNumber(value: string): boolean {
        const num = Number(value)
        return !isNaN(num) && isFinite(num)
    }

    /**
     * Valida que un valor sea un número positivo
     */
    private isPositiveNumber(value: string): boolean {
        const num = Number(value)
        return this.isValidNumber(value) && num > 0
    }

    /**
     * Valida que un valor sea un puerto válido (1-65535)
     */
    private isValidPort(value: string): boolean {
        const port = Number(value)
        return this.isValidNumber(value) && port >= 1 && port <= 65535
    }

    /**
     * Valida que un valor sea un nivel de log válido
     */
    private isValidLogLevel(value: string): boolean {
        const validLevels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']
        return validLevels.includes(value.toLowerCase())
    }

    /**
     * Valida que un valor sea un tipo de base de datos válido
     */
    private isValidDbType(value: string): boolean {
        const validTypes = ['memory', 'json', 'mongo', 'mysql', 'postgres']
        return validTypes.includes(value.toLowerCase())
    }

    /**
     * Valida que un valor sea un entorno válido
     */
    private isValidNodeEnv(value: string): boolean {
        const validEnvs = ['development', 'production', 'test', 'staging']
        return validEnvs.includes(value.toLowerCase())
    }

    /**
     * Valida configuración del servidor
     */
    private validateServerConfig(): void {
        this.validateVar({
            name: 'PORT',
            required: false,
            defaultValue: '3008',
            validator: (value) => this.isValidPort(value),
            errorMessage: 'PORT must be a valid port number (1-65535)'
        })

        this.validateVar({
            name: 'NODE_ENV',
            required: false,
            defaultValue: 'development',
            validator: (value) => this.isValidNodeEnv(value),
            errorMessage: 'NODE_ENV must be one of: development, production, test, staging'
        })
    }

    /**
     * Valida configuración de API security
     */
    private validateApiSecurity(): void {
        this.validateVar({
            name: 'API_KEY',
            required: true,
            errorMessage: 'API_KEY is required for authentication. Set it in your .env file'
        })

        this.validateVar({
            name: 'API_SECRET',
            required: true,
            errorMessage: 'API_SECRET is required for authentication. Set it in your .env file'
        })

        // Validar longitud mínima de seguridad
        const apiKey = process.env.API_KEY
        const apiSecret = process.env.API_SECRET

        if (apiKey && apiKey.length < 8) {
            this.warnings.push('API_KEY should be at least 8 characters for better security')
        }

        if (apiSecret && apiSecret.length < 16) {
            this.warnings.push('API_SECRET should be at least 16 characters for better security')
        }

        // Advertencia para valores de ejemplo
        if (apiKey === 'your-api-key-here') {
            this.errors.push('API_KEY is still set to the example value. Please change it!')
        }

        if (apiSecret === 'your-api-secret-here') {
            this.errors.push('API_SECRET is still set to the example value. Please change it!')
        }
    }

    /**
     * Valida configuración de rate limiting
     */
    private validateRateLimiting(): void {
        this.validateVar({
            name: 'RATE_LIMIT_MAX_REQUESTS',
            required: false,
            defaultValue: '100',
            validator: (value) => this.isPositiveNumber(value),
            errorMessage: 'RATE_LIMIT_MAX_REQUESTS must be a positive number'
        })

        this.validateVar({
            name: 'RATE_LIMIT_WINDOW_MS',
            required: false,
            defaultValue: '60000',
            validator: (value) => this.isPositiveNumber(value),
            errorMessage: 'RATE_LIMIT_WINDOW_MS must be a positive number (milliseconds)'
        })
    }

    /**
     * Valida configuración de logging
     */
    private validateLogging(): void {
        this.validateVar({
            name: 'LOG_LEVEL',
            required: false,
            defaultValue: 'info',
            validator: (value) => this.isValidLogLevel(value),
            errorMessage: 'LOG_LEVEL must be one of: fatal, error, warn, info, debug, trace, silent'
        })
    }

    /**
     * Valida que un valor sea un número en un rango
     */
    private isNumberInRange(value: string, min: number, max: number): boolean {
        const num = Number(value)
        return this.isValidNumber(value) && num >= min && num <= max
    }

    /**
     * Valida que un valor sea un número de teléfono en formato E.164
     */
    private isValidPhoneNumber(value: string): boolean {
        // Formato E.164: +[country code][number]
        // Ejemplo: +1234567890
        return /^\+?[1-9]\d{1,14}$/.test(value)
    }

    /**
     * Valida que un valor sea un booleano válido
     */
    private isValidBoolean(value: string): boolean {
        return ['true', 'false', '1', '0', 'yes', 'no'].includes(value.toLowerCase())
    }

    /**
     * Valida configuración del bot de WhatsApp
     */
    private validateBotConfig(): void {
        this.validateVar({
            name: 'BOT_USE_PAIRING_CODE',
            required: false,
            defaultValue: 'false',
            validator: (value) => this.isValidBoolean(value),
            errorMessage: 'BOT_USE_PAIRING_CODE must be a boolean (true/false)'
        })

        // Si se usa pairing code, el número de teléfono es obligatorio
        const usePairingCode = process.env.BOT_USE_PAIRING_CODE?.toLowerCase()
        if (usePairingCode === 'true' || usePairingCode === '1' || usePairingCode === 'yes') {
            this.validateVar({
                name: 'BOT_PHONE_NUMBER',
                required: true,
                validator: (value) => this.isValidPhoneNumber(value),
                errorMessage:
                    'BOT_PHONE_NUMBER must be a valid international phone number in E.164 format (e.g., +1234567890)'
            })
        } else {
            this.validateVar({
                name: 'BOT_PHONE_NUMBER',
                required: false,
                validator: (value) => this.isValidPhoneNumber(value),
                errorMessage:
                    'BOT_PHONE_NUMBER must be a valid international phone number in E.164 format (e.g., +1234567890)'
            })
        }

        this.validateVar({
            name: 'BOT_MAX_RECONNECT_ATTEMPTS',
            required: false,
            defaultValue: '5',
            validator: (value) => this.isNumberInRange(value, 1, 10),
            errorMessage: 'BOT_MAX_RECONNECT_ATTEMPTS must be between 1 and 10'
        })

        this.validateVar({
            name: 'BOT_QR_TIMEOUT_MS',
            required: false,
            defaultValue: '60000',
            validator: (value) => this.isNumberInRange(value, 10000, 300000),
            errorMessage: 'BOT_QR_TIMEOUT_MS must be between 10000ms and 300000ms'
        })
    }

    /**
     * Valida configuración de gestión de memoria
     */
    private validateMemoryConfig(): void {
        this.validateVar({
            name: 'MEMORY_LIMIT_MB',
            required: false,
            defaultValue: '500',
            validator: (value) => this.isNumberInRange(value, 10, 1000),
            errorMessage: 'MEMORY_LIMIT_MB must be between 10 and 1000'
        })

        this.validateVar({
            name: 'MEMORY_CHECK_INTERVAL_MS',
            required: false,
            defaultValue: '300000',
            validator: (value) => this.isPositiveNumber(value),
            errorMessage: 'MEMORY_CHECK_INTERVAL_MS must be a positive number (milliseconds)'
        })
    }

    /**
     * Valida configuración de base de datos
     */
    private validateDatabase(): void {
        this.validateVar({
            name: 'DB_TYPE',
            required: false,
            defaultValue: 'memory',
            validator: (value) => this.isValidDbType(value),
            errorMessage: 'DB_TYPE must be one of: memory, json, mongo, mysql, postgres'
        })

        const dbType = (process.env.DB_TYPE || 'memory').toLowerCase()

        // Validación específica según el tipo de BD
        switch (dbType) {
            case 'json':
                this.validateVar({
                    name: 'DB_JSON_PATH',
                    required: false,
                    defaultValue: './db.json'
                })
                break

            case 'mongo':
                this.validateVar({
                    name: 'DB_MONGO_URI',
                    required: true,
                    errorMessage: 'DB_MONGO_URI is required when using MongoDB'
                })
                this.validateVar({
                    name: 'DB_MONGO_NAME',
                    required: false,
                    defaultValue: 'whatsapp_bot'
                })
                break

            case 'mysql':
                this.validateVar({
                    name: 'DB_MYSQL_HOST',
                    required: true,
                    errorMessage: 'DB_MYSQL_HOST is required when using MySQL'
                })
                this.validateVar({
                    name: 'DB_MYSQL_PORT',
                    required: false,
                    defaultValue: '3306',
                    validator: (value) => this.isValidPort(value),
                    errorMessage: 'DB_MYSQL_PORT must be a valid port number'
                })
                this.validateVar({
                    name: 'DB_MYSQL_USER',
                    required: true,
                    errorMessage: 'DB_MYSQL_USER is required when using MySQL'
                })
                this.validateVar({
                    name: 'DB_MYSQL_PASSWORD',
                    required: false,
                    defaultValue: ''
                })
                this.validateVar({
                    name: 'DB_MYSQL_DATABASE',
                    required: true,
                    errorMessage: 'DB_MYSQL_DATABASE is required when using MySQL'
                })
                break

            case 'postgres':
                this.validateVar({
                    name: 'DB_POSTGRES_HOST',
                    required: true,
                    errorMessage: 'DB_POSTGRES_HOST is required when using PostgreSQL'
                })
                this.validateVar({
                    name: 'DB_POSTGRES_PORT',
                    required: false,
                    defaultValue: '5432',
                    validator: (value) => this.isValidPort(value),
                    errorMessage: 'DB_POSTGRES_PORT must be a valid port number'
                })
                this.validateVar({
                    name: 'DB_POSTGRES_USER',
                    required: true,
                    errorMessage: 'DB_POSTGRES_USER is required when using PostgreSQL'
                })
                this.validateVar({
                    name: 'DB_POSTGRES_PASSWORD',
                    required: false,
                    defaultValue: ''
                })
                this.validateVar({
                    name: 'DB_POSTGRES_DATABASE',
                    required: true,
                    errorMessage: 'DB_POSTGRES_DATABASE is required when using PostgreSQL'
                })
                break

            case 'memory':
                // Memory no requiere configuración adicional
                break
        }
    }

    /**
     * Ejecuta todas las validaciones
     */
    validate(): ValidationResult {
        this.errors = []
        this.warnings = []

        logger.info('Validating environment variables...')

        this.validateServerConfig()
        this.validateApiSecurity()
        this.validateRateLimiting()
        this.validateLogging()
        this.validateBotConfig()
        this.validateMemoryConfig()
        this.validateDatabase()

        // Mostrar warnings
        if (this.warnings.length > 0) {
            this.warnings.forEach((warning) => {
                logger.warn(warning)
            })
        }

        // Mostrar errores
        if (this.errors.length > 0) {
            logger.error({ errors: this.errors }, 'Environment validation failed')
            this.errors.forEach((error) => {
                logger.error(`  - ${error}`)
            })
        } else {
            logger.info('Environment validation passed ✓')
        }

        return {
            valid: this.errors.length === 0,
            errors: this.errors,
            warnings: this.warnings
        }
    }

    /**
     * Valida y termina el proceso si hay errores
     */
    validateOrExit(): void {
        const result = this.validate()

        if (!result.valid) {
            logger.fatal('Cannot start application due to environment validation errors')
            logger.fatal('Please check your .env file and fix the errors listed above')
            process.exit(1)
        }
    }
}

/**
 * Crea y retorna una instancia del validador
 */
export const createEnvValidator = (): EnvValidator => {
    return new EnvValidator()
}
