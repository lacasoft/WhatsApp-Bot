/**
 * Sistema centralizado de mensajes
 * Todos los mensajes del bot, API y errores están aquí para fácil mantenimiento
 * e internacionalización futura
 */

/**
 * Mensajes de los flujos conversacionales del bot
 */
export const botFlows = {
    welcome: {
        greeting: '🙌 Hola, bienvenido al *Chatbot*',
        introduction: [
            'Te comparto los siguientes enlaces de interés sobre el proyecto',
            '👉 *doc* para ver la documentación'
        ].join('\n'),
        fallback: 'Deberías escribir *doc*'
    },
    documentation: {
        intro: [
            'Puedes ver la documentación en el repositorio del proyecto',
            '📄 Revisa los archivos README.md y API_DOCUMENTATION.md',
            '',
            '¿Quieres continuar? *yes*'
        ].join('\n'),
        thanks: '¡Gracias!'
    },
    register: {
        askName: '¿Cuál es tu nombre?',
        askAge: '¿Cuál es tu edad?',
        confirmation: (name: string, age: string) => `${name}, ¡gracias por tu información!: Tu edad: ${age}`
    },
    samples: {
        intro: '💪 Te enviaré muchos archivos...',
        sendingImage: 'Enviar imagen desde local',
        sendingVideo: 'Enviar video desde URL',
        sendingAudio: 'Enviar audio desde URL',
        sendingFile: 'Enviar archivo desde URL'
    }
}

/**
 * Mensajes de respuestas de la API REST
 */
export const apiResponses = {
    success: {
        messageSent: 'Mensaje enviado exitosamente',
        registerTriggered: 'Flujo de registro activado',
        samplesTriggered: 'Flujo de ejemplos activado',
        blacklistUpdated: (action: string) =>
            `Número ${action === 'add' ? 'agregado a' : 'eliminado de'} la lista negra`
    },
    health: {
        ok: 'ok'
    },
    memory: {
        ok: 'ok',
        gcTriggered: 'Recolección de basura activada',
        gcUnavailable: 'GC no disponible - ejecuta con --expose-gc',
        unavailable: 'no disponible'
    }
}

/**
 * Mensajes de error de la API
 */
export const apiErrors = {
    auth: {
        missingHeaders: 'Faltan encabezados de autenticación: se requieren x-api-key y x-api-secret',
        invalidCredentials: 'Credenciales de API inválidas'
    },
    validation: {
        requestBodyRequired: 'Se requiere el cuerpo de la solicitud',
        invalidPhoneNumber: 'Formato de número de teléfono inválido',
        messageRequired: 'Se requiere un mensaje y no puede estar vacío',
        invalidUrl: 'Formato de URL inválido para urlMedia',
        nameRequired: 'Se requiere un nombre y debe tener entre 1 y 100 caracteres',
        invalidIntent: 'El intent debe ser "add" o "remove"'
    },
    rateLimit: {
        tooManyRequests: 'Demasiadas solicitudes, por favor inténtalo de nuevo más tarde',
        retryAfter: (seconds: number) => `${seconds} segundos`
    },
    server: {
        internalError: 'Error interno del servidor'
    }
}

/**
 * Mensajes de validación de variables de entorno
 */
export const envValidation = {
    server: {
        invalidPort: 'PORT debe ser un número de puerto válido (1-65535)',
        invalidNodeEnv: 'NODE_ENV debe ser uno de: development, production, test, staging'
    },
    security: {
        apiKeyRequired: 'API_KEY es requerida para la autenticación. Establécela en tu archivo .env',
        apiSecretRequired: 'API_SECRET es requerida para la autenticación. Establécela en tu archivo .env',
        apiKeyTooShort: 'API_KEY debe tener al menos 8 caracteres para mejor seguridad',
        apiSecretTooShort: 'API_SECRET debe tener al menos 16 caracteres para mejor seguridad',
        apiKeyIsExample: 'API_KEY todavía está configurada con el valor de ejemplo. ¡Por favor cámbiala!',
        apiSecretIsExample: 'API_SECRET todavía está configurada con el valor de ejemplo. ¡Por favor cámbiala!'
    },
    rateLimit: {
        maxRequestsInvalid: 'RATE_LIMIT_MAX_REQUESTS debe ser un número positivo',
        windowMsInvalid: 'RATE_LIMIT_WINDOW_MS debe ser un número positivo (milisegundos)'
    },
    logging: {
        invalidLogLevel: 'LOG_LEVEL debe ser uno de: fatal, error, warn, info, debug, trace, silent'
    },
    bot: {
        invalidPairingCode: 'BOT_USE_PAIRING_CODE debe ser un booleano (true/false)',
        phoneNumberRequired:
            'BOT_PHONE_NUMBER debe ser un número de teléfono internacional válido en formato E.164 (por ejemplo, +1234567890)',
        reconnectAttemptsInvalid: 'BOT_MAX_RECONNECT_ATTEMPTS debe estar entre 1 y 10',
        qrTimeoutInvalid: 'BOT_QR_TIMEOUT_MS debe estar entre 10000ms y 300000ms'
    },
    memory: {
        limitInvalid: 'MEMORY_LIMIT_MB debe estar entre 10 y 1000',
        intervalInvalid: 'MEMORY_CHECK_INTERVAL_MS debe ser un número positivo (milisegundos)'
    },
    database: {
        invalidType: 'DB_TYPE debe ser uno de: memory, json, mongo, mysql, postgres',
        mongo: {
            uriRequired: 'DB_MONGO_URI es requerida cuando se usa MongoDB'
        },
        mysql: {
            hostRequired: 'DB_MYSQL_HOST es requerido cuando se usa MySQL',
            userRequired: 'DB_MYSQL_USER es requerido cuando se usa MySQL',
            databaseRequired: 'DB_MYSQL_DATABASE es requerido cuando se usa MySQL',
            portInvalid: 'DB_MYSQL_PORT debe ser un número de puerto válido'
        },
        postgres: {
            hostRequired: 'DB_POSTGRES_HOST es requerido cuando se usa PostgreSQL',
            userRequired: 'DB_POSTGRES_USER es requerido cuando se usa PostgreSQL',
            databaseRequired: 'DB_POSTGRES_DATABASE es requerido cuando se usa PostgreSQL',
            portInvalid: 'DB_POSTGRES_PORT debe ser un número de puerto válido'
        }
    }
}

/**
 * Mensajes de logging
 */
export const logMessages = {
    app: {
        starting: 'Iniciando aplicación',
        validating: 'Validando variables de entorno...',
        validationPassed: 'Validación de entorno completada ✓',
        validationFailed: 'Falló la validación de entorno',
        cannotStart: 'No se puede iniciar la aplicación debido a errores en la validación del entorno',
        checkEnvFile: 'Por favor revisa tu archivo .env y corrige los errores listados arriba',
        serverStarted: 'Servidor iniciado correctamente',
        shutdownSignal: 'Se recibió señal de apagado'
    },
    bot: {
        initializingFlows: 'Inicializando flujos del bot',
        creatingInstance: 'Creando instancia del bot',
        welcomeTriggered: 'Flujo de bienvenida activado',
        userRequestedDoc: 'El usuario solicitó la documentación',
        userDidNotTypeDoc: 'El usuario no escribió doc'
    },
    auth: {
        initializingMiddleware: 'Inicializando middleware de autenticación',
        authenticationFailed: 'Fallo en la autenticación'
    },
    http: {
        sendingMessage: 'Enviando mensaje',
        messageSent: 'Mensaje enviado exitosamente',
        validationFailed: 'Falló la validación',
        requestError: 'Error en la solicitud'
    },
    memory: {
        starting: 'Iniciando monitor de memoria',
        started: 'El monitor de memoria ya está iniciado',
        stopped: 'Monitor de memoria detenido',
        check: 'Revisión de memoria',
        approaching: 'El uso de memoria se está acercando al límite',
        exceeded: 'Se superó el límite de memoria pero GC no está disponible',
        gcTriggered: 'Recolección de basura activada',
        gcError: 'Error durante la recolección de basura',
        gcUnavailable: 'No se puede forzar GC - no disponible',
        gcCompleted: 'Recolección de basura manual completada',
        gcFailed: 'Error al forzar la recolección de basura',
        recommendation: {
            increaseLimit: 'Considera aumentar MEMORY_LIMIT_MB o optimizar el uso de memoria',
            useExposeGc: 'Ejecuta Node.js con el flag --expose-gc para habilitar la GC manual',
            useExposeGcFlag: 'Ejecuta Node.js con el flag --expose-gc'
        }
    },
    database: {
        creating: 'Creando adaptador de base de datos',
        usingMemory: 'Usando base de datos en memoria (los datos se perderán al reiniciar)',
        usingJson: 'Usando base de datos en archivo JSON',
        usingMongo: 'Usando base de datos MongoDB',
        usingMysql: 'Usando base de datos MySQL',
        usingPostgres: 'Usando base de datos PostgreSQL'
    }
}

/**
 * Helper para obtener mensajes de forma type-safe
 */
export const messages = {
    bot: botFlows,
    api: apiResponses,
    errors: apiErrors,
    env: envValidation,
    logs: logMessages
} as const

/**
 * Type helper para acceder a mensajes anidados
 */
export type Messages = typeof messages

/**
 * Export default para uso conveniente
 */
export default messages
