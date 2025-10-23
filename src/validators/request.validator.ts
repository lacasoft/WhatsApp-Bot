/**
 * Validadores para las peticiones de los endpoints
 */

import messages from '../utils/messages'

export interface SendMessageRequest {
    number: string
    message: string
    urlMedia?: string
}

export interface RegisterRequest {
    number: string
    name: string
}

export interface BlacklistRequest {
    number: string
    intent: 'add' | 'remove'
}

/**
 * Valida que el número de teléfono tenga un formato válido
 */
export const isValidPhoneNumber = (number: string): boolean => {
    if (!number || typeof number !== 'string') return false
    // Validar que sea un número con posibles + y dígitos (formato internacional)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/
    return phoneRegex.test(number.replace(/[\s-]/g, ''))
}

/**
 * Valida que el mensaje no esté vacío
 */
export const isValidMessage = (message: string): boolean => {
    return typeof message === 'string' && message.trim().length > 0
}

/**
 * Valida que la URL tenga un formato válido (opcional)
 * Solo acepta URLs con protocolo http o https
 */
export const isValidUrl = (url?: string): boolean => {
    if (!url) return true // Es opcional
    try {
        const parsed = new URL(url)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
        return false
    }
}

/**
 * Valida que el nombre no esté vacío
 */
export const isValidName = (name: string): boolean => {
    return typeof name === 'string' && name.trim().length > 0 && name.length <= 100
}

/**
 * Valida que el intent sea válido
 */
export const isValidIntent = (intent: string): boolean => {
    return intent === 'add' || intent === 'remove'
}

/**
 * Valida la petición de envío de mensaje
 */
export const validateSendMessageRequest = (body: unknown): { valid: boolean; error?: string } => {
    if (!body || typeof body !== 'object') {
        return { valid: false, error: messages.errors.validation.requestBodyRequired }
    }

    const data = body as Record<string, unknown>

    if (!isValidPhoneNumber(data.number as string)) {
        return { valid: false, error: messages.errors.validation.invalidPhoneNumber }
    }

    if (!isValidMessage(data.message as string)) {
        return { valid: false, error: messages.errors.validation.messageRequired }
    }

    if (!isValidUrl(data.urlMedia as string)) {
        return { valid: false, error: messages.errors.validation.invalidUrl }
    }

    return { valid: true }
}

/**
 * Valida la petición de registro
 */
export const validateRegisterRequest = (body: unknown): { valid: boolean; error?: string } => {
    if (!body || typeof body !== 'object') {
        return { valid: false, error: messages.errors.validation.requestBodyRequired }
    }

    const data = body as Record<string, unknown>

    if (!isValidPhoneNumber(data.number as string)) {
        return { valid: false, error: messages.errors.validation.invalidPhoneNumber }
    }

    if (!isValidName(data.name as string)) {
        return { valid: false, error: messages.errors.validation.nameRequired }
    }

    return { valid: true }
}

/**
 * Valida la petición de blacklist
 */
export const validateBlacklistRequest = (body: unknown): { valid: boolean; error?: string } => {
    if (!body || typeof body !== 'object') {
        return { valid: false, error: messages.errors.validation.requestBodyRequired }
    }

    const data = body as Record<string, unknown>

    if (!isValidPhoneNumber(data.number as string)) {
        return { valid: false, error: messages.errors.validation.invalidPhoneNumber }
    }

    if (!isValidIntent(data.intent as string)) {
        return { valid: false, error: messages.errors.validation.invalidIntent }
    }

    return { valid: true }
}
