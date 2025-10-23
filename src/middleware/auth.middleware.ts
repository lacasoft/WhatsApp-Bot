import { IncomingMessage, ServerResponse } from 'http'

/**
 * Middleware para validar API Key y API Secret en los headers
 * @param apiKey - API Key esperada desde variables de entorno
 * @param apiSecret - API Secret esperado desde variables de entorno
 */
export const createAuthMiddleware = (apiKey: string, apiSecret: string) => {
    return (req: IncomingMessage, res: ServerResponse): boolean => {
        const receivedApiKey = req.headers['x-api-key'] as string
        const receivedApiSecret = req.headers['x-api-secret'] as string

        // Validar que los headers existan
        if (!receivedApiKey || !receivedApiSecret) {
            res.writeHead(401, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'error',
                    message: 'Missing authentication headers: x-api-key and x-api-secret are required'
                })
            )
            return false
        }

        // Validar que coincidan con los valores configurados
        if (receivedApiKey !== apiKey || receivedApiSecret !== apiSecret) {
            res.writeHead(403, { 'Content-Type': 'application/json' })
            res.end(
                JSON.stringify({
                    status: 'error',
                    message: 'Invalid API credentials'
                })
            )
            return false
        }

        return true
    }
}
