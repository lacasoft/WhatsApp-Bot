/**
 * Índice de todos los flujos conversacionales del bot
 *
 * Cada flujo maneja una funcionalidad específica:
 * - welcomeFlow: Saludo inicial y redirección a documentación
 * - documentationFlow: Muestra información de la documentación
 * - registerFlow: Captura datos del usuario (nombre y edad)
 * - samplesFlow: Envía ejemplos de multimedia
 */

export { welcomeFlow } from './welcome.flow'
export { documentationFlow } from './documentation.flow'
export { registerFlow } from './register.flow'
export { samplesFlow } from './samples.flow'
