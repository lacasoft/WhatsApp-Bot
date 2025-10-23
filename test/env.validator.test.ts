import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { createEnvValidator } from '../src/utils/env.validator'

describe('Environment Validator', () => {
    let originalEnv: NodeJS.ProcessEnv

    beforeEach(() => {
        // Guardar variables de entorno originales
        originalEnv = { ...process.env }
        // Limpiar variables de entorno para cada test
        process.env = {}
    })

    afterEach(() => {
        // Restaurar variables de entorno originales
        process.env = originalEnv
    })

    describe('Server Configuration', () => {
        it('should use default PORT if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.PORT).toBe('3008')
        })

        it('should validate PORT is a valid port number', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.PORT = '99999'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('PORT must be a valid port number (1-65535)')
        })

        it('should accept valid PORT', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.PORT = '8080'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.PORT).toBe('8080')
        })

        it('should use default NODE_ENV if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.NODE_ENV).toBe('development')
        })

        it('should validate NODE_ENV is valid', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.NODE_ENV = 'invalid'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('NODE_ENV must be one of: development, production, test, staging')
        })
    })

    describe('API Security', () => {
        it('should require API_KEY', () => {
            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('API_KEY is required for authentication. Set it in your .env file')
        })

        it('should require API_SECRET', () => {
            process.env.API_KEY = 'test-key-12345'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('API_SECRET is required for authentication. Set it in your .env file')
        })

        it('should warn if API_KEY is too short', () => {
            process.env.API_KEY = 'short'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(result.warnings).toContain('API_KEY should be at least 8 characters for better security')
        })

        it('should warn if API_SECRET is too short', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'short'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(result.warnings).toContain('API_SECRET should be at least 16 characters for better security')
        })

        it('should reject example API_KEY value', () => {
            process.env.API_KEY = 'your-api-key-here'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('API_KEY is still set to the example value. Please change it!')
        })

        it('should reject example API_SECRET value', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'your-api-secret-here'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('API_SECRET is still set to the example value. Please change it!')
        })
    })

    describe('Rate Limiting', () => {
        it('should use default RATE_LIMIT_MAX_REQUESTS if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.RATE_LIMIT_MAX_REQUESTS).toBe('100')
        })

        it('should validate RATE_LIMIT_MAX_REQUESTS is positive', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.RATE_LIMIT_MAX_REQUESTS = '-10'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('RATE_LIMIT_MAX_REQUESTS must be a positive number')
        })

        it('should validate RATE_LIMIT_WINDOW_MS is positive', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.RATE_LIMIT_WINDOW_MS = '0'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('RATE_LIMIT_WINDOW_MS must be a positive number (milliseconds)')
        })
    })

    describe('Logging', () => {
        it('should use default LOG_LEVEL if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.LOG_LEVEL).toBe('info')
        })

        it('should validate LOG_LEVEL is valid', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.LOG_LEVEL = 'invalid'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('LOG_LEVEL must be one of: fatal, error, warn, info, debug, trace, silent')
        })

        it('should accept valid LOG_LEVEL', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.LOG_LEVEL = 'debug'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
        })
    })

    describe('Database Configuration', () => {
        it('should use default DB_TYPE if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.DB_TYPE).toBe('memory')
        })

        it('should validate DB_TYPE is valid', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.DB_TYPE = 'invalid'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('DB_TYPE must be one of: memory, json, mongo, mysql, postgres')
        })

        describe('JSON Database', () => {
            it('should use default path if not set', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'json'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
                expect(process.env.DB_JSON_PATH).toBe('./db.json')
            })
        })

        describe('MongoDB', () => {
            it('should require DB_MONGO_URI', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'mongo'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(false)
                expect(result.errors).toContain('DB_MONGO_URI is required when using MongoDB')
            })

            it('should use default DB_MONGO_NAME if not set', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'mongo'
                process.env.DB_MONGO_URI = 'mongodb://localhost:27017'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
                expect(process.env.DB_MONGO_NAME).toBe('whatsapp_bot')
            })
        })

        describe('MySQL', () => {
            it('should require host, user, and database', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'mysql'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(false)
                expect(result.errors).toContain('DB_MYSQL_HOST is required when using MySQL')
                expect(result.errors).toContain('DB_MYSQL_USER is required when using MySQL')
                expect(result.errors).toContain('DB_MYSQL_DATABASE is required when using MySQL')
            })

            it('should use default port if not set', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'mysql'
                process.env.DB_MYSQL_HOST = 'localhost'
                process.env.DB_MYSQL_USER = 'root'
                process.env.DB_MYSQL_DATABASE = 'test'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
                expect(process.env.DB_MYSQL_PORT).toBe('3306')
            })
        })

        describe('PostgreSQL', () => {
            it('should require host, user, and database', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'postgres'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(false)
                expect(result.errors).toContain('DB_POSTGRES_HOST is required when using PostgreSQL')
                expect(result.errors).toContain('DB_POSTGRES_USER is required when using PostgreSQL')
                expect(result.errors).toContain('DB_POSTGRES_DATABASE is required when using PostgreSQL')
            })

            it('should use default port if not set', () => {
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.DB_TYPE = 'postgres'
                process.env.DB_POSTGRES_HOST = 'localhost'
                process.env.DB_POSTGRES_USER = 'postgres'
                process.env.DB_POSTGRES_DATABASE = 'test'

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
                expect(process.env.DB_POSTGRES_PORT).toBe('5432')
            })
        })
    })

    describe('Bot Configuration', () => {
        it('should use default BOT_USE_PAIRING_CODE if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.BOT_USE_PAIRING_CODE).toBe('false')
        })

        it('should validate BOT_USE_PAIRING_CODE is boolean', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_USE_PAIRING_CODE = 'invalid'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('BOT_USE_PAIRING_CODE must be a boolean (true/false)')
        })

        it('should accept valid boolean values for BOT_USE_PAIRING_CODE', () => {
            // Solo valores que resultan en false para no requerir teléfono
            const validFalseValues = ['false', '0', 'no']

            for (const value of validFalseValues) {
                // Reset env para cada iteración
                process.env = { ...originalEnv }
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.BOT_USE_PAIRING_CODE = value

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
            }

            // Valores que resultan en true deben tener teléfono
            const validTrueValues = ['true', '1', 'yes']

            for (const value of validTrueValues) {
                // Reset env para cada iteración
                process.env = { ...originalEnv }
                process.env.API_KEY = 'test-key-12345'
                process.env.API_SECRET = 'test-secret-1234567890'
                process.env.BOT_USE_PAIRING_CODE = value
                process.env.BOT_PHONE_NUMBER = '+1234567890' // Agregar teléfono

                const validator = createEnvValidator()
                const result = validator.validate()

                expect(result.valid).toBe(true)
            }
        })

        it('should require BOT_PHONE_NUMBER when pairing code is enabled', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_USE_PAIRING_CODE = 'true'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain(
                'BOT_PHONE_NUMBER must be a valid international phone number in E.164 format (e.g., +1234567890)'
            )
        })

        it('should validate BOT_PHONE_NUMBER format', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_USE_PAIRING_CODE = 'true'
            process.env.BOT_PHONE_NUMBER = 'invalid-phone'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain(
                'BOT_PHONE_NUMBER must be a valid international phone number in E.164 format (e.g., +1234567890)'
            )
        })

        it('should accept valid phone number in E.164 format', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_USE_PAIRING_CODE = 'true'
            process.env.BOT_PHONE_NUMBER = '+1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
        })

        it('should use default BOT_MAX_RECONNECT_ATTEMPTS if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.BOT_MAX_RECONNECT_ATTEMPTS).toBe('5')
        })

        it('should validate BOT_MAX_RECONNECT_ATTEMPTS is in range', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_MAX_RECONNECT_ATTEMPTS = '15'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('BOT_MAX_RECONNECT_ATTEMPTS must be between 1 and 10')
        })

        it('should accept valid BOT_MAX_RECONNECT_ATTEMPTS', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_MAX_RECONNECT_ATTEMPTS = '3'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
        })

        it('should use default BOT_QR_TIMEOUT_MS if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.BOT_QR_TIMEOUT_MS).toBe('60000')
        })

        it('should validate BOT_QR_TIMEOUT_MS is in range', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.BOT_QR_TIMEOUT_MS = '5000' // Too low

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('BOT_QR_TIMEOUT_MS must be between 10000ms and 300000ms')
        })
    })

    describe('Memory Configuration', () => {
        it('should use default MEMORY_LIMIT_MB if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.MEMORY_LIMIT_MB).toBe('500')
        })

        it('should validate MEMORY_LIMIT_MB is in range', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.MEMORY_LIMIT_MB = '5' // Too low

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('MEMORY_LIMIT_MB must be between 10 and 1000')
        })

        it('should accept valid MEMORY_LIMIT_MB', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.MEMORY_LIMIT_MB = '256'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
        })

        it('should use default MEMORY_CHECK_INTERVAL_MS if not set', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(process.env.MEMORY_CHECK_INTERVAL_MS).toBe('300000')
        })

        it('should validate MEMORY_CHECK_INTERVAL_MS is positive', () => {
            process.env.API_KEY = 'test-key-12345'
            process.env.API_SECRET = 'test-secret-1234567890'
            process.env.MEMORY_CHECK_INTERVAL_MS = '-1000'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(false)
            expect(result.errors).toContain('MEMORY_CHECK_INTERVAL_MS must be a positive number (milliseconds)')
        })
    })

    describe('Complete Valid Configuration', () => {
        it('should pass with all valid values', () => {
            process.env.PORT = '3000'
            process.env.NODE_ENV = 'production'
            process.env.API_KEY = 'secure-api-key-123'
            process.env.API_SECRET = 'very-secure-secret-456789'
            process.env.RATE_LIMIT_MAX_REQUESTS = '200'
            process.env.RATE_LIMIT_WINDOW_MS = '30000'
            process.env.LOG_LEVEL = 'warn'
            process.env.BOT_USE_PAIRING_CODE = 'false'
            process.env.BOT_MAX_RECONNECT_ATTEMPTS = '5'
            process.env.BOT_QR_TIMEOUT_MS = '60000'
            process.env.MEMORY_LIMIT_MB = '500'
            process.env.MEMORY_CHECK_INTERVAL_MS = '300000'
            process.env.DB_TYPE = 'json'
            process.env.DB_JSON_PATH = './data/production.json'

            const validator = createEnvValidator()
            const result = validator.validate()

            expect(result.valid).toBe(true)
            expect(result.errors).toHaveLength(0)
        })
    })
})
