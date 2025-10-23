import { IncomingMessage } from 'http'

/**
 * Tipos para el bot de WhatsApp
 */

export interface BotBlacklist {
    add: (number: string) => void
    remove: (number: string) => void
    checkIf: (number: string) => boolean
}

export interface BotInstance {
    sendMessage: (number: string, message: string, options?: { media?: string | null }) => Promise<void>
    dispatch: (event: string, data: { from: string; name?: string }) => Promise<void>
    blacklist: BotBlacklist
}

export interface RequestWithBody extends IncomingMessage {
    body: unknown
}

export interface SendMessageBody {
    number: string
    message: string
    urlMedia?: string
}

export interface RegisterBody {
    number: string
    name: string
}

export interface BlacklistBody {
    number: string
    intent: 'add' | 'remove'
}
