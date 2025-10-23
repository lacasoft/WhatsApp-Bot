import { addKeyword, utils } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { botLogger } from '../utils/logger'
import messages from '../utils/messages'

/**
 * Flujo de registro de usuarios
 * Trigger: Evento 'REGISTER_FLOW'
 * Captura el nombre y edad del usuario y los guarda en el estado
 */
export const registerFlow = addKeyword<Provider, Database>(utils.setEvent('REGISTER_FLOW'))
    .addAnswer(messages.bot.register.askName, { capture: true }, async (ctx, { state }) => {
        botLogger.info({ from: ctx.from, name: ctx.body }, 'User provided name')
        await state.update({ name: ctx.body })
    })
    .addAnswer(messages.bot.register.askAge, { capture: true }, async (ctx, { state }) => {
        botLogger.info({ from: ctx.from, age: ctx.body }, 'User provided age')
        await state.update({ age: ctx.body })
    })
    .addAction(async (ctx, { flowDynamic, state }) => {
        const name = state.get('name')
        const age = state.get('age')

        botLogger.info(
            {
                from: ctx.from,
                name,
                age
            },
            'Registration completed'
        )

        await flowDynamic(messages.bot.register.confirmation(name, age))
    })
