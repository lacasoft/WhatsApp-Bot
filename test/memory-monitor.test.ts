import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals'
import { MemoryMonitor } from '../src/utils/memory-monitor'

// Mock del logger
jest.mock('../src/utils/logger', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn()
    }
}))

describe('MemoryMonitor', () => {
    let monitor: MemoryMonitor

    beforeEach(() => {
        monitor = new MemoryMonitor(100, 1000) // 100MB limit, 1 second interval
    })

    afterEach(() => {
        if (monitor) {
            monitor.stop()
        }
    })

    describe('Constructor and Configuration', () => {
        it('should create a memory monitor with default values', () => {
            const defaultMonitor = new MemoryMonitor()
            expect(defaultMonitor).toBeInstanceOf(MemoryMonitor)
            defaultMonitor.stop()
        })

        it('should create a memory monitor with custom values', () => {
            const customMonitor = new MemoryMonitor(200, 5000)
            expect(customMonitor).toBeInstanceOf(MemoryMonitor)
            customMonitor.stop()
        })
    })

    describe('Start and Stop', () => {
        it('should start monitoring', () => {
            monitor.start()
            expect(monitor.isMonitoring()).toBe(true)
        })

        it('should stop monitoring', () => {
            monitor.start()
            expect(monitor.isMonitoring()).toBe(true)
            monitor.stop()
            expect(monitor.isMonitoring()).toBe(false)
        })

        it('should not start monitoring twice', () => {
            monitor.start()
            monitor.start() // Segunda llamada debe ser ignorada
            expect(monitor.isMonitoring()).toBe(true)
        })

        it('should handle stop when not started', () => {
            expect(() => monitor.stop()).not.toThrow()
        })
    })

    describe('Memory Statistics', () => {
        it('should return memory stats', () => {
            const stats = monitor.getStats()

            expect(stats).toHaveProperty('heapUsedMB')
            expect(stats).toHaveProperty('heapTotalMB')
            expect(stats).toHaveProperty('rssMB')
            expect(stats).toHaveProperty('externalMB')
            expect(stats).toHaveProperty('arrayBuffersMB')
            expect(stats).toHaveProperty('timestamp')
        })

        it('should return stats with valid numbers', () => {
            const stats = monitor.getStats()

            expect(typeof stats.heapUsedMB).toBe('number')
            expect(typeof stats.heapTotalMB).toBe('number')
            expect(typeof stats.rssMB).toBe('number')
            expect(typeof stats.externalMB).toBe('number')
            expect(typeof stats.arrayBuffersMB).toBe('number')

            expect(stats.heapUsedMB).toBeGreaterThan(0)
            expect(stats.heapTotalMB).toBeGreaterThan(0)
            expect(stats.rssMB).toBeGreaterThan(0)
        })

        it('should return stats with valid timestamp', () => {
            const stats = monitor.getStats()

            expect(typeof stats.timestamp).toBe('string')
            expect(new Date(stats.timestamp).toString()).not.toBe('Invalid Date')
        })

        it('should return stats even when not monitoring', () => {
            const stats = monitor.getStats()
            expect(stats).toBeDefined()
        })
    })

    describe('Garbage Collection', () => {
        it('should return false if GC is not available', () => {
            const originalGc = global.gc
            delete global.gc

            const result = monitor.forceGarbageCollection()
            expect(result).toBe(false)

            // Restore
            if (originalGc) {
                global.gc = originalGc
            }
        })

        it('should attempt GC if available', () => {
            // Solo probar si GC está disponible
            if (global.gc) {
                const result = monitor.forceGarbageCollection()
                expect(result).toBe(true)
            } else {
                // Si no está disponible, verificar que retorna false
                const result = monitor.forceGarbageCollection()
                expect(result).toBe(false)
            }
        })
    })

    describe('Monitoring Status', () => {
        it('should report not monitoring initially', () => {
            const newMonitor = new MemoryMonitor()
            expect(newMonitor.isMonitoring()).toBe(false)
            newMonitor.stop()
        })

        it('should report monitoring after start', () => {
            monitor.start()
            expect(monitor.isMonitoring()).toBe(true)
        })

        it('should report not monitoring after stop', () => {
            monitor.start()
            monitor.stop()
            expect(monitor.isMonitoring()).toBe(false)
        })
    })

    describe('Memory Stats Consistency', () => {
        it('should have heapUsed less than or equal to heapTotal', () => {
            const stats = monitor.getStats()
            expect(stats.heapUsedMB).toBeLessThanOrEqual(stats.heapTotalMB)
        })

        it('should have positive memory values', () => {
            const stats = monitor.getStats()
            expect(stats.heapUsedMB).toBeGreaterThanOrEqual(0)
            expect(stats.heapTotalMB).toBeGreaterThan(0)
            expect(stats.rssMB).toBeGreaterThan(0)
            expect(stats.externalMB).toBeGreaterThanOrEqual(0)
            expect(stats.arrayBuffersMB).toBeGreaterThanOrEqual(0)
        })
    })
})
