import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger, authLogger } from '../utils/logger'
import { validateBlacklistRequest } from '../validators/request.validator'
import { RateLimiter } from '../middleware/rate-limit.middleware'
import messages from '../utils/messages'
import { BotInstance, RequestWithBody, BlacklistBody } from '../types/bot.types'

/**
 * Servicio de blacklist
 * Maneja la adición y eliminación de números de la lista negra
 */

interface BlacklistServiceDeps {
    bot: BotInstance
    rateLimiter: RateLimiter
    authMiddleware: (req: IncomingMessage, res: ServerResponse) => boolean
}

/**
 * Handler para gestionar la blacklist
 * Requiere autenticación y rate limiting
 */
export const blacklistHandler = ({ bot, rateLimiter, authMiddleware }: BlacklistServiceDeps) => {
    return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        const startTime = Date.now()

        try {
            // Rate limiting
            if (!rateLimiter.middleware(req, res)) return

            // Validar autenticación
            if (!authMiddleware(req, res)) {
                authLogger.warn({ path: '/v1/blacklist' }, messages.logs.auth.authenticationFailed)
                return
            }

            // Validar entrada
            const validation = validateBlacklistRequest((req as RequestWithBody).body)
            if (!validation.valid) {
                httpLogger.warn({ error: validation.error }, messages.logs.http.validationFailed)
                res.writeHead(400, { 'Content-Type': 'application/json' })
                res.end(
                    JSON.stringify({
                        status: 'error',
                        message: validation.error
                    })
                )
                return
            }

            const { number, intent } = (req as RequestWithBody).body as BlacklistBody
            httpLogger.info({ number, intent }, 'Managing blacklist')

            if (intent === 'remove') {
                bot.blacklist.remove(number)
            } else if (intent === 'add') {
                bot.blacklist.add(number)
            }

            const duration = Date.now() - startTime
            httpLogger.info({ number, intent, duration }, 'Blacklist updated successfully')

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'success',
                    number,
                    intent,
                    message: messages.api.success.blacklistUpdated(intent)
                })
            )
            return
        } catch (error) {
            const duration = Date.now() - startTime
            httpLogger.error({ error, duration }, messages.logs.http.requestError)
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'error',
                    message: messages.errors.server.internalError
                })
            )
            return
        }
    }
}
