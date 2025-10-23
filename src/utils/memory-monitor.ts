import { logger } from './logger'

/**
 * Estadísticas de uso de memoria del proceso
 */
export interface MemoryStats {
    heapUsedMB: number
    heapTotalMB: number
    rssMB: number
    externalMB: number
    arrayBuffersMB: number
    timestamp: string
}

/**
 * Monitor de memoria del proceso Node.js
 * Realiza checks periódicos y puede forzar garbage collection si es necesario
 */
export class MemoryMonitor {
    private cleanupInterval: NodeJS.Timeout | null = null
    private readonly memoryLimitMB: number
    private readonly cleanupIntervalMs: number
    private isRunning = false

    /**
     * Constructor del monitor de memoria
     * @param memoryLimitMB Límite de memoria en MB antes de forzar GC (default: 500)
     * @param cleanupIntervalMs Intervalo de checks en ms (default: 300000 - 5 minutos)
     */
    constructor(memoryLimitMB: number = 500, cleanupIntervalMs: number = 300000) {
        this.memoryLimitMB = memoryLimitMB
        this.cleanupIntervalMs = cleanupIntervalMs
    }

    /**
     * Iniciar el monitor de memoria
     */
    start(): void {
        if (this.cleanupInterval) {
            logger.warn('Memory monitor already started')
            return
        }

        logger.info(
            {
                memoryLimitMB: this.memoryLimitMB,
                cleanupIntervalMs: this.cleanupIntervalMs,
                gcAvailable: typeof global.gc !== 'undefined'
            },
            'Starting memory monitor'
        )

        this.isRunning = true

        // Realizar un check inicial
        this.checkMemory()

        // Configurar checks periódicos
        this.cleanupInterval = setInterval(() => {
            this.checkMemory()
        }, this.cleanupIntervalMs)
    }

    /**
     * Detener el monitor de memoria
     */
    stop(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval)
            this.cleanupInterval = null
            this.isRunning = false
            logger.info('Memory monitor stopped')
        }
    }

    /**
     * Obtener estadísticas actuales de memoria
     */
    getStats(): MemoryStats {
        const usage = process.memoryUsage()
        return {
            heapUsedMB: Math.round(usage.heapUsed / 1024 / 1024),
            heapTotalMB: Math.round(usage.heapTotal / 1024 / 1024),
            rssMB: Math.round(usage.rss / 1024 / 1024),
            externalMB: Math.round(usage.external / 1024 / 1024),
            arrayBuffersMB: Math.round((usage.arrayBuffers || 0) / 1024 / 1024),
            timestamp: new Date().toISOString()
        }
    }

    /**
     * Verificar si el monitor está en ejecución
     */
    isMonitoring(): boolean {
        return this.isRunning
    }

    /**
     * Realizar un check de memoria y tomar acciones si es necesario
     */
    private checkMemory(): void {
        const stats = this.getStats()
        const usagePercentage = Math.round((stats.heapUsedMB / this.memoryLimitMB) * 100)

        logger.debug(
            {
                heapUsedMB: stats.heapUsedMB,
                heapTotalMB: stats.heapTotalMB,
                rssMB: stats.rssMB,
                usagePercentage
            },
            'Memory check'
        )

        // Advertencia si se está cerca del límite (80%)
        if (stats.heapUsedMB > this.memoryLimitMB * 0.8) {
            logger.warn(
                {
                    currentMB: stats.heapUsedMB,
                    limitMB: this.memoryLimitMB,
                    percentage: usagePercentage,
                    recommendation: 'Consider increasing MEMORY_LIMIT_MB or optimizing memory usage'
                },
                'Memory usage approaching limit'
            )
        }

        // Trigger garbage collection si se excede el límite y GC está disponible
        if (stats.heapUsedMB > this.memoryLimitMB) {
            if (global.gc) {
                const beforeGC = stats.heapUsedMB

                try {
                    global.gc()
                    const afterStats = this.getStats()
                    const freedMB = beforeGC - afterStats.heapUsedMB

                    logger.info(
                        {
                            beforeMB: beforeGC,
                            afterMB: afterStats.heapUsedMB,
                            freedMB,
                            success: freedMB > 0
                        },
                        'Garbage collection triggered'
                    )
                } catch (error) {
                    logger.error(
                        {
                            error: error instanceof Error ? error.message : 'Unknown error'
                        },
                        'Error during garbage collection'
                    )
                }
            } else {
                logger.warn(
                    {
                        currentMB: stats.heapUsedMB,
                        limitMB: this.memoryLimitMB,
                        recommendation: 'Run Node.js with --expose-gc flag to enable manual GC'
                    },
                    'Memory limit exceeded but GC not available'
                )
            }
        }
    }

    /**
     * Forzar garbage collection manualmente (si está disponible)
     * @returns true si se ejecutó GC, false si no está disponible
     */
    forceGarbageCollection(): boolean {
        if (!global.gc) {
            logger.warn(
                {
                    recommendation: 'Run Node.js with --expose-gc flag'
                },
                'Cannot force GC - not available'
            )
            return false
        }

        const beforeStats = this.getStats()

        try {
            global.gc()
            const afterStats = this.getStats()
            const freedMB = beforeStats.heapUsedMB - afterStats.heapUsedMB

            logger.info(
                {
                    beforeMB: beforeStats.heapUsedMB,
                    afterMB: afterStats.heapUsedMB,
                    freedMB
                },
                'Manual garbage collection completed'
            )

            return true
        } catch (error) {
            logger.error(
                {
                    error: error instanceof Error ? error.message : 'Unknown error'
                },
                'Error forcing garbage collection'
            )
            return false
        }
    }
}
