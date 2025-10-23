import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger, authLogger } from '../utils/logger'
import { validateRegisterRequest } from '../validators/request.validator'
import { RateLimiter } from '../middleware/rate-limit.middleware'
import messages from '../utils/messages'
import { BotInstance, RequestWithBody, RegisterBody } from '../types/bot.types'

/**
 * Servicio de registro de usuarios
 * Maneja el disparo del flujo de registro
 */

interface RegisterServiceDeps {
    bot: BotInstance
    rateLimiter: RateLimiter
    authMiddleware: (req: IncomingMessage, res: ServerResponse) => boolean
}

/**
 * Handler para disparar el flujo de registro
 * Requiere autenticación y rate limiting
 */
export const registerFlowHandler = ({ bot, rateLimiter, authMiddleware }: RegisterServiceDeps) => {
    return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        const startTime = Date.now()

        try {
            // Rate limiting
            if (!rateLimiter.middleware(req, res)) return

            // Validar autenticación
            if (!authMiddleware(req, res)) {
                authLogger.warn({ path: '/v1/register' }, messages.logs.auth.authenticationFailed)
                return
            }

            // Validar entrada
            const validation = validateRegisterRequest((req as RequestWithBody).body)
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

            const { number, name } = (req as RequestWithBody).body as RegisterBody
            httpLogger.info({ number, name }, 'Triggering register flow')

            await bot.dispatch('REGISTER_FLOW', { from: number, name })

            const duration = Date.now() - startTime
            httpLogger.info({ number, duration }, 'Register flow triggered successfully')

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'success',
                    message: messages.api.success.registerTriggered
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
