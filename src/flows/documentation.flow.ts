import { addKeyword } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { botLogger } from '../utils/logger'
import { registerFlow } from './register.flow'
import messages from '../utils/messages'

/**
 * Flujo de documentación
 * Trigger: Keyword 'doc'
 * Muestra información sobre la documentación del proyecto
 * y pregunta si el usuario desea continuar con el registro
 */
export const documentationFlow = addKeyword<Provider, Database>('doc').addAnswer(
    messages.bot.documentation.intro,
    { capture: true },
    async (ctx, { gotoFlow, flowDynamic }) => {
        botLogger.info({ from: ctx.from, body: ctx.body }, 'Documentation flow triggered')

        if (ctx.body.toLocaleLowerCase().includes('yes')) {
            botLogger.info({ from: ctx.from }, 'User accepted, going to register flow')
            return gotoFlow(registerFlow)
        }

        await flowDynamic(messages.bot.documentation.thanks)
        botLogger.info({ from: ctx.from }, 'User declined registration')
        return
    }
)
