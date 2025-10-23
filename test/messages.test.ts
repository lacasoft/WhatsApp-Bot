import { describe, it, expect } from '@jest/globals'
import messages from '../src/utils/messages'

describe('Messages Structure', () => {
    describe('Bot Flow Messages', () => {
        it('should have welcome messages', () => {
            expect(messages.bot.welcome.greeting).toBeDefined()
            expect(typeof messages.bot.welcome.greeting).toBe('string')
            expect(messages.bot.welcome.introduction).toBeDefined()
            expect(messages.bot.welcome.fallback).toBeDefined()
        })

        it('should have documentation messages', () => {
            expect(messages.bot.documentation.intro).toBeDefined()
            expect(messages.bot.documentation.thanks).toBeDefined()
        })

        it('should have register messages', () => {
            expect(messages.bot.register.askName).toBeDefined()
            expect(messages.bot.register.askAge).toBeDefined()
            expect(typeof messages.bot.register.confirmation).toBe('function')
        })

        it('should have samples messages', () => {
            expect(messages.bot.samples.intro).toBeDefined()
            expect(messages.bot.samples.sendingImage).toBeDefined()
            expect(messages.bot.samples.sendingVideo).toBeDefined()
            expect(messages.bot.samples.sendingAudio).toBeDefined()
            expect(messages.bot.samples.sendingFile).toBeDefined()
        })
    })

    describe('API Response Messages', () => {
        it('should have success messages', () => {
            expect(messages.api.success.messageSent).toBeDefined()
            expect(messages.api.success.registerTriggered).toBeDefined()
            expect(messages.api.success.samplesTriggered).toBeDefined()
            expect(typeof messages.api.success.blacklistUpdated).toBe('function')
        })

        it('should have health messages', () => {
            expect(messages.api.health.ok).toBe('ok')
        })

        it('should have memory messages', () => {
            expect(messages.api.memory.ok).toBe('ok')
            expect(messages.api.memory.gcTriggered).toBeDefined()
            expect(messages.api.memory.gcUnavailable).toBeDefined()
            expect(messages.api.memory.unavailable).toBeDefined()
        })
    })

    describe('API Error Messages', () => {
        it('should have auth error messages', () => {
            expect(messages.errors.auth.missingHeaders).toBeDefined()
            expect(messages.errors.auth.invalidCredentials).toBeDefined()
        })

        it('should have validation error messages', () => {
            expect(messages.errors.validation.requestBodyRequired).toBeDefined()
            expect(messages.errors.validation.invalidPhoneNumber).toBeDefined()
            expect(messages.errors.validation.messageRequired).toBeDefined()
            expect(messages.errors.validation.invalidUrl).toBeDefined()
            expect(messages.errors.validation.nameRequired).toBeDefined()
            expect(messages.errors.validation.invalidIntent).toBeDefined()
        })

        it('should have rate limit error messages', () => {
            expect(messages.errors.rateLimit.tooManyRequests).toBeDefined()
            expect(typeof messages.errors.rateLimit.retryAfter).toBe('function')
        })

        it('should have server error messages', () => {
            expect(messages.errors.server.internalError).toBeDefined()
        })
    })

    describe('Environment Validation Messages', () => {
        it('should have server validation messages', () => {
            expect(messages.env.server.invalidPort).toBeDefined()
            expect(messages.env.server.invalidNodeEnv).toBeDefined()
        })

        it('should have security validation messages', () => {
            expect(messages.env.security.apiKeyRequired).toBeDefined()
            expect(messages.env.security.apiSecretRequired).toBeDefined()
            expect(messages.env.security.apiKeyTooShort).toBeDefined()
            expect(messages.env.security.apiSecretTooShort).toBeDefined()
        })

        it('should have bot validation messages', () => {
            expect(messages.env.bot.invalidPairingCode).toBeDefined()
            expect(messages.env.bot.phoneNumberRequired).toBeDefined()
            expect(messages.env.bot.reconnectAttemptsInvalid).toBeDefined()
            expect(messages.env.bot.qrTimeoutInvalid).toBeDefined()
        })

        it('should have memory validation messages', () => {
            expect(messages.env.memory.limitInvalid).toBeDefined()
            expect(messages.env.memory.intervalInvalid).toBeDefined()
        })

        it('should have database validation messages', () => {
            expect(messages.env.database.invalidType).toBeDefined()
            expect(messages.env.database.mongo.uriRequired).toBeDefined()
            expect(messages.env.database.mysql.hostRequired).toBeDefined()
            expect(messages.env.database.postgres.hostRequired).toBeDefined()
        })
    })

    describe('Log Messages', () => {
        it('should have app log messages', () => {
            expect(messages.logs.app.starting).toBeDefined()
            expect(messages.logs.app.validating).toBeDefined()
            expect(messages.logs.app.validationPassed).toBeDefined()
            expect(messages.logs.app.serverStarted).toBeDefined()
        })

        it('should have bot log messages', () => {
            expect(messages.logs.bot.initializingFlows).toBeDefined()
            expect(messages.logs.bot.creatingInstance).toBeDefined()
            expect(messages.logs.bot.welcomeTriggered).toBeDefined()
        })

        it('should have memory log messages', () => {
            expect(messages.logs.memory.starting).toBeDefined()
            expect(messages.logs.memory.check).toBeDefined()
            expect(messages.logs.memory.gcTriggered).toBeDefined()
            expect(messages.logs.memory.recommendation.increaseLimit).toBeDefined()
        })
    })

    describe('Function Messages', () => {
        it('should generate correct confirmation message', () => {
            const result = messages.bot.register.confirmation('John', '25')
            expect(result).toContain('John')
            expect(result).toContain('25')
            expect(result).toContain('thanks for your information')
        })

        it('should generate correct blacklist update message', () => {
            const addResult = messages.api.success.blacklistUpdated('add')
            expect(addResult).toContain('added to')

            const removeResult = messages.api.success.blacklistUpdated('remove')
            expect(removeResult).toContain('removed from')
        })

        it('should generate correct retry after message', () => {
            const result = messages.errors.rateLimit.retryAfter(45)
            expect(result).toContain('45')
            expect(result).toContain('seconds')
        })
    })

    describe('Messages Type Safety', () => {
        it('should be accessible via messages object', () => {
            expect(messages.bot).toBeDefined()
            expect(messages.api).toBeDefined()
            expect(messages.errors).toBeDefined()
            expect(messages.env).toBeDefined()
            expect(messages.logs).toBeDefined()
        })

        it('should have consistent structure', () => {
            // Verificar que todas las secciones principales existen
            const mainSections = ['bot', 'api', 'errors', 'env', 'logs']
            mainSections.forEach((section) => {
                expect(messages).toHaveProperty(section)
            })
        })
    })
})
