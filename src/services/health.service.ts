import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger } from '../utils/logger'
import { RateLimiter } from '../middleware/rate-limit.middleware'

/**
 * Servicio de Health Check
 * Proporciona información sobre el estado del servidor
 */

/**
 * Handler para el endpoint de health check
 * No requiere autenticación ni rate limiting
 */
export const healthCheckHandler = (rateLimiter: RateLimiter) => {
    return (_req: IncomingMessage, res: ServerResponse): void => {
        const healthInfo = {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
            rateLimiter: rateLimiter.getStats()
        }

        httpLogger.debug(healthInfo, 'Health check request')

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(healthInfo))
        return
    }
}
