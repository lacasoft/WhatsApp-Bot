import { IncomingMessage, ServerResponse } from 'http'
import { httpLogger, authLogger } from '../utils/logger'
import { validateSendMessageRequest } from '../validators/request.validator'
import { RateLimiter } from '../middleware/rate-limit.middleware'
import messages from '../utils/messages'
import { BotInstance, RequestWithBody, SendMessageBody } from '../types/bot.types'

/**
 * Servicio de envío de mensajes
 * Maneja el envío de mensajes de WhatsApp a través del bot
 */

interface MessageServiceDeps {
    bot: BotInstance
    rateLimiter: RateLimiter
    authMiddleware: (req: IncomingMessage, res: ServerResponse) => boolean
}

/**
 * Handler para enviar mensajes de WhatsApp
 * Requiere autenticación y rate limiting
 */
export const sendMessageHandler = ({ bot, rateLimiter, authMiddleware }: MessageServiceDeps) => {
    return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        const startTime = Date.now()

        try {
            // Rate limiting
            if (!rateLimiter.middleware(req, res)) return

            // Validar autenticación
            if (!authMiddleware(req, res)) {
                authLogger.warn({ path: '/v1/messages' }, messages.logs.auth.authenticationFailed)
                return
            }

            // Validar entrada
            const validation = validateSendMessageRequest((req as RequestWithBody).body)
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

            const { number, message, urlMedia } = (req as RequestWithBody).body as SendMessageBody
            httpLogger.info({ number, hasMedia: !!urlMedia }, messages.logs.http.sendingMessage)

            await bot.sendMessage(number, message, { media: urlMedia ?? null })

            const duration = Date.now() - startTime
            httpLogger.info({ number, duration }, messages.logs.http.messageSent)

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'success',
                    message: messages.logs.http.messageSent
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
