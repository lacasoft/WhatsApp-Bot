import pino from 'pino'

const isDevelopment = process.env.NODE_ENV !== 'production'

/**
 * Logger centralizado usando Pino
 * En desarrollo: muestra logs formateados con pino-pretty
 * En producción: logs en formato JSON para parsing
 */
export const logger = pino({
    level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
    transport: isDevelopment
        ? {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  translateTime: 'HH:MM:ss Z',
                  ignore: 'pid,hostname'
              }
          }
        : undefined,
    formatters: {
        level: (label) => {
            return { level: label.toUpperCase() }
        }
    }
})

/**
 * Logger específico para solicitudes HTTP
 */
export const httpLogger = logger.child({ context: 'HTTP' })

/**
 * Logger específico para el bot
 */
export const botLogger = logger.child({ context: 'BOT' })

/**
 * Logger específico para autenticación
 */
export const authLogger = logger.child({ context: 'AUTH' })

/**
 * Logger específico para validación
 */
export const validationLogger = logger.child({ context: 'VALIDATION' })
