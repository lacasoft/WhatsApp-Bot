import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger } from '../utils/logger'

interface RateLimitEntry {
    count: number
    resetTime: number
}

/**
 * Middleware de rate limiting para proteger contra abuso del API
 * Implementa un algoritmo de ventana deslizante
 * Configuración desde variables de entorno:
 * - RATE_LIMIT_MAX_REQUESTS: Máximo de peticiones por ventana (default: 100)
 * - RATE_LIMIT_WINDOW_MS: Ventana de tiempo en milisegundos (default: 60000)
 */
export class RateLimiter {
    private requests: Map<string, RateLimitEntry>
    private readonly maxRequests: number
    private readonly windowMs: number

    constructor(maxRequests?: number, windowMs?: number) {
        this.requests = new Map()
        this.maxRequests = maxRequests ?? parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10)
        this.windowMs = windowMs ?? parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10)

        httpLogger.info(
            {
                maxRequests: this.maxRequests,
                windowMs: this.windowMs
            },
            'Rate limiter initialized'
        )

        // Limpiar entradas expiradas cada minuto
        setInterval(() => this.cleanup(), 60000)
    }

    /**
     * Obtiene el identificador del cliente (IP o header personalizado)
     */
    private getClientId(req: IncomingMessage): string {
        // Intentar obtener IP real detrás de proxy
        const forwarded = req.headers['x-forwarded-for'] as string
        const ip = forwarded ? forwarded.split(',')[0] : req.socket.remoteAddress
        return ip || 'unknown'
    }

    /**
     * Limpia entradas expiradas del mapa
     */
    private cleanup(): void {
        const now = Date.now()
        for (const [key, entry] of this.requests.entries()) {
            if (now > entry.resetTime) {
                this.requests.delete(key)
            }
        }
    }

    /**
     * Middleware para limitar las peticiones
     */
    public middleware = (req: IncomingMessage, res: ServerResponse): boolean => {
        const clientId = this.getClientId(req)
        const now = Date.now()

        let entry = this.requests.get(clientId)

        if (!entry || now > entry.resetTime) {
            // Nueva ventana de tiempo
            entry = {
                count: 1,
                resetTime: now + this.windowMs
            }
            this.requests.set(clientId, entry)
            return true
        }

        if (entry.count >= this.maxRequests) {
            // Límite excedido
            const retryAfter = Math.ceil((entry.resetTime - now) / 1000)

            httpLogger.warn(
                {
                    clientId,
                    count: entry.count,
                    maxRequests: this.maxRequests,
                    retryAfter
                },
                'Rate limit exceeded'
            )

            res.writeHead(429, {
                'Content-Type': 'application/json',
                'Retry-After': retryAfter.toString(),
                'X-RateLimit-Limit': this.maxRequests.toString(),
                'X-RateLimit-Remaining': '0',
                'X-RateLimit-Reset': entry.resetTime.toString()
            })
            res.end(
                JSON.stringify({
                    status: 'error',
                    message: 'Too many requests, please try again later',
                    retryAfter: `${retryAfter} seconds`
                })
            )
            return false
        }

        // Incrementar contador
        entry.count++
        this.requests.set(clientId, entry)

        // Agregar headers informativos
        const remaining = this.maxRequests - entry.count
        res.setHeader('X-RateLimit-Limit', this.maxRequests.toString())
        res.setHeader('X-RateLimit-Remaining', remaining.toString())
        res.setHeader('X-RateLimit-Reset', entry.resetTime.toString())

        return true
    }

    /**
     * Obtiene estadísticas del rate limiter
     */
    public getStats(): { totalClients: number; activeRequests: number } {
        return {
            totalClients: this.requests.size,
            activeRequests: Array.from(this.requests.values()).reduce((sum, entry) => sum + entry.count, 0)
        }
    }
}
