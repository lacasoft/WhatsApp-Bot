import { addKeyword } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { botLogger } from '../utils/logger'
import { documentationFlow } from './documentation.flow'
import messages from '../utils/messages'

/**
 * Flujo de bienvenida
 * Trigger: Keywords ['hi', 'hello', 'hola']
 * Saluda al usuario y lo dirige hacia la documentación
 */
export const welcomeFlow = addKeyword<Provider, Database>(['hi', 'hello', 'hola'])
    .addAnswer(messages.bot.welcome.greeting, null, async (ctx) => {
        botLogger.info({ from: ctx.from, trigger: ctx.body }, messages.logs.bot.welcomeTriggered)
    })
    .addAnswer(
        messages.bot.welcome.introduction,
        { delay: 800, capture: true },
        async (ctx, { fallBack }) => {
            if (!ctx.body.toLocaleLowerCase().includes('doc')) {
                botLogger.warn({ from: ctx.from, body: ctx.body }, messages.logs.bot.userDidNotTypeDoc)
                return fallBack(messages.bot.welcome.fallback)
            }

            botLogger.info({ from: ctx.from }, messages.logs.bot.userRequestedDoc)
            return
        },
        [documentationFlow]
    )
