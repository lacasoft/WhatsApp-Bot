import { addKeyword, utils } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { botLogger } from '../utils/logger'
import messages from '../utils/messages'

/**
 * Flujo de ejemplos multimedia
 * Trigger: Keyword 'samples' o evento 'SAMPLES'
 * Envía diferentes tipos de archivos multimedia al usuario
 * como ejemplo de las capacidades del bot
 */
export const samplesFlow = addKeyword<Provider, Database>(['samples', utils.setEvent('SAMPLES')])
    .addAnswer(messages.bot.samples.intro, null, async (ctx) => {
        botLogger.info({ from: ctx.from }, 'Samples flow triggered')
    })
    .addAnswer(
        messages.bot.samples.sendingImage,
        { media: 'https://buddigthoma.com/mp3s_all/M/Metallica/Metallica%20(Black%20Album)/folder.jpg' },
        async (ctx) => {
            botLogger.debug({ from: ctx.from, type: 'image' }, 'Sending local image')
        }
    )
    .addAnswer(
        messages.bot.samples.sendingVideo,
        {
            media: 'https://www.templier.eu/VIDEO-CLIPS/HARD%20ROCK/2011%20-%20Scorpions%20:%20Tainted%20Love%20(854x480).mp4'
        },
        async (ctx) => {
            botLogger.debug({ from: ctx.from, type: 'video' }, 'Sending video from URL')
        }
    )
    .addAnswer(
        messages.bot.samples.sendingAudio,
        {
            media: 'https://buddigthoma.com/mp3s_all/M/Metallica/Metallica%20(Black%20Album)/08%20-%20Nothing%20Else%20Matters.mp3'
        },
        async (ctx) => {
            botLogger.debug({ from: ctx.from, type: 'audio' }, 'Sending audio from URL')
        }
    )
    .addAnswer(
        messages.bot.samples.sendingFile,
        {
            media: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
        },
        async (ctx) => {
            botLogger.debug({ from: ctx.from, type: 'pdf' }, 'Sending PDF from URL')
            botLogger.info({ from: ctx.from }, 'Samples flow completed')
        }
    )
