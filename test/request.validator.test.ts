import {
    isValidPhoneNumber,
    isValidMessage,
    isValidUrl,
    isValidName,
    isValidIntent,
    validateSendMessageRequest,
    validateRegisterRequest,
    validateBlacklistRequest
} from '../src/validators/request.validator'

describe('Phone Number Validation', () => {
    test('should validate correct international phone numbers', () => {
        expect(isValidPhoneNumber('+1234567890')).toBe(true)
        expect(isValidPhoneNumber('+521234567890')).toBe(true)
        expect(isValidPhoneNumber('+34612345678')).toBe(true)
    })

    test('should accept numbers without + prefix', () => {
        expect(isValidPhoneNumber('1234567890')).toBe(true)
    })

    test('should reject invalid phone numbers', () => {
        expect(isValidPhoneNumber('')).toBe(false)
        expect(isValidPhoneNumber('abc')).toBe(false)
        expect(isValidPhoneNumber('+1')).toBe(false)
        expect(isValidPhoneNumber('++123456789')).toBe(false)
    })

    test('should handle phone numbers with spaces and dashes', () => {
        expect(isValidPhoneNumber('+1 234 567 890')).toBe(true)
        expect(isValidPhoneNumber('+1-234-567-890')).toBe(true)
    })
})

describe('Message Validation', () => {
    test('should validate non-empty messages', () => {
        expect(isValidMessage('Hello')).toBe(true)
        expect(isValidMessage('This is a test message')).toBe(true)
    })

    test('should reject empty or whitespace messages', () => {
        expect(isValidMessage('')).toBe(false)
        expect(isValidMessage('   ')).toBe(false)
        expect(isValidMessage('  \n\t  ')).toBe(false)
    })
})

describe('URL Validation', () => {
    test('should validate correct URLs', () => {
        expect(isValidUrl('https://example.com')).toBe(true)
        expect(isValidUrl('http://example.com/path')).toBe(true)
        expect(isValidUrl('https://example.com/image.jpg')).toBe(true)
    })

    test('should accept undefined or empty for optional URL', () => {
        expect(isValidUrl()).toBe(true)
        expect(isValidUrl(undefined)).toBe(true)
    })

    test('should reject invalid URLs', () => {
        expect(isValidUrl('not-a-url')).toBe(false)
        expect(isValidUrl('htp://wrong')).toBe(false)
    })
})

describe('Name Validation', () => {
    test('should validate correct names', () => {
        expect(isValidName('John')).toBe(true)
        expect(isValidName('John Doe')).toBe(true)
        expect(isValidName('María García')).toBe(true)
    })

    test('should reject empty names', () => {
        expect(isValidName('')).toBe(false)
        expect(isValidName('   ')).toBe(false)
    })

    test('should reject names longer than 100 characters', () => {
        const longName = 'a'.repeat(101)
        expect(isValidName(longName)).toBe(false)
    })

    test('should accept names up to 100 characters', () => {
        const maxName = 'a'.repeat(100)
        expect(isValidName(maxName)).toBe(true)
    })
})

describe('Intent Validation', () => {
    test('should validate correct intents', () => {
        expect(isValidIntent('add')).toBe(true)
        expect(isValidIntent('remove')).toBe(true)
    })

    test('should reject invalid intents', () => {
        expect(isValidIntent('delete')).toBe(false)
        expect(isValidIntent('ADD')).toBe(false)
        expect(isValidIntent('')).toBe(false)
    })
})

describe('Send Message Request Validation', () => {
    test('should validate correct send message request', () => {
        const result = validateSendMessageRequest({
            number: '+1234567890',
            message: 'Hello',
            urlMedia: 'https://example.com/image.jpg'
        })
        expect(result.valid).toBe(true)
        expect(result.error).toBeUndefined()
    })

    test('should validate request without urlMedia', () => {
        const result = validateSendMessageRequest({
            number: '+1234567890',
            message: 'Hello'
        })
        expect(result.valid).toBe(true)
    })

    test('should reject request with missing body', () => {
        const result = validateSendMessageRequest(null)
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Request body is required')
    })

    test('should reject request with invalid phone number', () => {
        const result = validateSendMessageRequest({
            number: 'invalid',
            message: 'Hello'
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Invalid phone number format')
    })

    test('should reject request with empty message', () => {
        const result = validateSendMessageRequest({
            number: '+1234567890',
            message: ''
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Message is required and cannot be empty')
    })

    test('should reject request with invalid URL', () => {
        const result = validateSendMessageRequest({
            number: '+1234567890',
            message: 'Hello',
            urlMedia: 'not-a-url'
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Invalid URL format for urlMedia')
    })
})

describe('Register Request Validation', () => {
    test('should validate correct register request', () => {
        const result = validateRegisterRequest({
            number: '+1234567890',
            name: 'John Doe'
        })
        expect(result.valid).toBe(true)
        expect(result.error).toBeUndefined()
    })

    test('should reject request with missing body', () => {
        const result = validateRegisterRequest(null)
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Request body is required')
    })

    test('should reject request with invalid phone number', () => {
        const result = validateRegisterRequest({
            number: 'invalid',
            name: 'John'
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Invalid phone number format')
    })

    test('should reject request with invalid name', () => {
        const result = validateRegisterRequest({
            number: '+1234567890',
            name: ''
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Name is required and must be between 1-100 characters')
    })
})

describe('Blacklist Request Validation', () => {
    test('should validate correct blacklist add request', () => {
        const result = validateBlacklistRequest({
            number: '+1234567890',
            intent: 'add'
        })
        expect(result.valid).toBe(true)
        expect(result.error).toBeUndefined()
    })

    test('should validate correct blacklist remove request', () => {
        const result = validateBlacklistRequest({
            number: '+1234567890',
            intent: 'remove'
        })
        expect(result.valid).toBe(true)
    })

    test('should reject request with missing body', () => {
        const result = validateBlacklistRequest(null)
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Request body is required')
    })

    test('should reject request with invalid phone number', () => {
        const result = validateBlacklistRequest({
            number: 'invalid',
            intent: 'add'
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Invalid phone number format')
    })

    test('should reject request with invalid intent', () => {
        const result = validateBlacklistRequest({
            number: '+1234567890',
            intent: 'delete'
        })
        expect(result.valid).toBe(false)
        expect(result.error).toBe('Intent must be either "add" or "remove"')
    })
})
