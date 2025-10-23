/**
 * Índice de todos los servicios del API REST
 *
 * Cada servicio maneja un endpoint específico:
 * - healthCheckHandler: GET /health - Estado del servidor
 * - sendMessageHandler: POST /v1/messages - Envío de mensajes
 * - registerFlowHandler: POST /v1/register - Disparo de flujo de registro
 * - samplesFlowHandler: POST /v1/samples - Disparo de flujo de ejemplos
 * - blacklistHandler: POST /v1/blacklist - Gestión de blacklist
 */

export { healthCheckHandler } from './health.service'
export { sendMessageHandler } from './messages.service'
export { registerFlowHandler } from './register.service'
export { samplesFlowHandler } from './samples.service'
export { blacklistHandler } from './blacklist.service'
