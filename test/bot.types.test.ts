import { BotInstance, BotBlacklist, SendMessageBody, RegisterBody, BlacklistBody } from '../src/types/bot.types'

describe('Bot Types', () => {
    describe('BotBlacklist', () => {
        it('should define correct structure for BotBlacklist', () => {
            const mockBlacklist: BotBlacklist = {
                add: (_number: string) => {},
                remove: (_number: string) => {},
                checkIf: (_number: string) => false
            }

            expect(mockBlacklist).toHaveProperty('add')
            expect(mockBlacklist).toHaveProperty('remove')
            expect(mockBlacklist).toHaveProperty('checkIf')
            expect(typeof mockBlacklist.add).toBe('function')
            expect(typeof mockBlacklist.remove).toBe('function')
            expect(typeof mockBlacklist.checkIf).toBe('function')
        })
    })

    describe('BotInstance', () => {
        it('should define correct structure for BotInstance', () => {
            const mockBot: BotInstance = {
                sendMessage: async (_number: string, _message: string, _options?: { media?: string | null }) => {},
                dispatch: async (_event: string, _data: { from: string; name?: string }) => {},
                blacklist: {
                    add: (_number: string) => {},
                    remove: (_number: string) => {},
                    checkIf: (_number: string) => false
                }
            }

            expect(mockBot).toHaveProperty('sendMessage')
            expect(mockBot).toHaveProperty('dispatch')
            expect(mockBot).toHaveProperty('blacklist')
            expect(typeof mockBot.sendMessage).toBe('function')
            expect(typeof mockBot.dispatch).toBe('function')
        })
    })

    describe('SendMessageBody', () => {
        it('should accept valid SendMessageBody structure', () => {
            const body: SendMessageBody = {
                number: '+1234567890',
                message: 'Hello World'
            }

            expect(body.number).toBe('+1234567890')
            expect(body.message).toBe('Hello World')
        })

        it('should accept SendMessageBody with optional urlMedia', () => {
            const body: SendMessageBody = {
                number: '+1234567890',
                message: 'Hello World',
                urlMedia: 'http://example.com/image.jpg'
            }

            expect(body.urlMedia).toBe('http://example.com/image.jpg')
        })
    })

    describe('RegisterBody', () => {
        it('should accept valid RegisterBody structure', () => {
            const body: RegisterBody = {
                number: '+1234567890',
                name: 'John Doe'
            }

            expect(body.number).toBe('+1234567890')
            expect(body.name).toBe('John Doe')
        })
    })

    describe('BlacklistBody', () => {
        it('should accept valid BlacklistBody with add intent', () => {
            const body: BlacklistBody = {
                number: '+1234567890',
                intent: 'add'
            }

            expect(body.number).toBe('+1234567890')
            expect(body.intent).toBe('add')
        })

        it('should accept valid BlacklistBody with remove intent', () => {
            const body: BlacklistBody = {
                number: '+1234567890',
                intent: 'remove'
            }

            expect(body.number).toBe('+1234567890')
            expect(body.intent).toBe('remove')
        })
    })
})
