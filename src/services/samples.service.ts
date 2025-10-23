import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger, authLogger } from '../utils/logger'
import { validateRegisterRequest } from '../validators/request.validator'
import { RateLimiter } from '../middleware/rate-limit.middleware'
import messages from '../utils/messages'
import { BotInstance, RequestWithBody, RegisterBody } from '../types/bot.types'

/**
 * Servicio de samples (ejemplos multimedia)
 * Maneja el disparo del flujo de ejemplos
 */

interface SamplesServiceDeps {
    bot: BotInstance
    rateLimiter: RateLimiter
    authMiddleware: (req: IncomingMessage, res: ServerResponse) => boolean
}

/**
 * Handler para disparar el flujo de samples
 * Requiere autenticación y rate limiting
 */
export const samplesFlowHandler = ({ bot, rateLimiter, authMiddleware }: SamplesServiceDeps) => {
    return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        const startTime = Date.now()

        try {
            // Rate limiting
            if (!rateLimiter.middleware(req, res)) return

            // Validar autenticación
            if (!authMiddleware(req, res)) {
                authLogger.warn({ path: '/v1/samples' }, messages.logs.auth.authenticationFailed)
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
            httpLogger.info({ number, name }, 'Triggering samples flow')

            await bot.dispatch('SAMPLES', { from: number, name })

            const duration = Date.now() - startTime
            httpLogger.info({ number, duration }, 'Samples flow triggered successfully')

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'success',
                    message: messages.api.success.samplesTriggered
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
