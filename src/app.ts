import { config } from 'dotenv'
import { createBot, createProvider, createFlow } from '@builderbot/bot'
import { BaileysProvider as Provider } from '@builderbot/provider-baileys'
import { createAuthMiddleware } from './middleware/auth.middleware'
import { RateLimiter } from './middleware/rate-limit.middleware'
import { logger, botLogger, authLogger } from './utils/logger'
import { welcomeFlow, registerFlow, samplesFlow } from './flows'
import {
    healthCheckHandler,
    sendMessageHandler,
    registerFlowHandler,
    samplesFlowHandler,
    blacklistHandler
} from './services'
import { DatabaseFactory } from './config/database.factory'
import { createEnvValidator } from './utils/env.validator'
import { MemoryMonitor } from './utils/memory-monitor'

// Cargar variables de entorno
config()

// Validar variables de entorno
const envValidator = createEnvValidator()
envValidator.validateOrExit()

const PORT = process.env.PORT ?? 3008
const API_KEY = process.env.API_KEY
const API_SECRET = process.env.API_SECRET

logger.info(
    {
        port: PORT,
        nodeEnv: process.env.NODE_ENV || 'development',
        dbType: process.env.DB_TYPE || 'memory'
    },
    'Application starting'
)

const main = async () => {
    botLogger.info('Initializing bot flows')
    const adapterFlow = createFlow([welcomeFlow, registerFlow, samplesFlow])

    botLogger.info('Creating Baileys provider')
    const adapterProvider = createProvider(Provider)

    // Crear base de datos desde configuración
    const dbConfig = DatabaseFactory.fromEnv()
    const adapterDB = DatabaseFactory.createDatabase(dbConfig)

    botLogger.info('Creating bot instance')
    const { handleCtx, httpServer } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB
    })

    // Crear middlewares
    authLogger.info('Initializing authentication middleware')
    const authMiddleware = createAuthMiddleware(API_KEY as string, API_SECRET as string)

    const rateLimiter = new RateLimiter()

    // Inicializar monitor de memoria
    const memoryLimitMB = Number(process.env.MEMORY_LIMIT_MB) || 500
    const memoryCheckIntervalMs = Number(process.env.MEMORY_CHECK_INTERVAL_MS) || 300000
    const memoryMonitor = new MemoryMonitor(memoryLimitMB, memoryCheckIntervalMs)
    memoryMonitor.start()

    logger.info(
        {
            memoryLimitMB,
            checkIntervalMs: memoryCheckIntervalMs
        },
        'Memory monitor initialized'
    )

    // Registrar endpoints usando servicios
    adapterProvider.server.get('/health', healthCheckHandler(rateLimiter))

    // Endpoint de estadísticas de memoria
    adapterProvider.server.get('/stats/memory', (_req, res) => {
        const stats = memoryMonitor.getStats()
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
            JSON.stringify(
                {
                    status: 'ok',
                    monitoring: memoryMonitor.isMonitoring(),
                    ...stats
                },
                null,
                2
            )
        )
    })

    // Endpoint para forzar garbage collection (solo para debugging)
    adapterProvider.server.post('/stats/gc', (_req, res) => {
        const success = memoryMonitor.forceGarbageCollection()
        const stats = memoryMonitor.getStats()
        res.writeHead(success ? 200 : 503, { 'Content-Type': 'application/json' })
        res.end(
            JSON.stringify(
                {
                    status: success ? 'ok' : 'unavailable',
                    message: success ? 'Garbage collection triggered' : 'GC not available - run with --expose-gc',
                    ...stats
                },
                null,
                2
            )
        )
    })

    adapterProvider.server.post(
        '/v1/messages',
        handleCtx(async (bot, req, res) => {
            await sendMessageHandler({ bot, rateLimiter, authMiddleware })(req, res)
        })
    )
    adapterProvider.server.post(
        '/v1/register',
        handleCtx(async (bot, req, res) => {
            await registerFlowHandler({ bot, rateLimiter, authMiddleware })(req, res)
        })
    )
    adapterProvider.server.post(
        '/v1/samples',
        handleCtx(async (bot, req, res) => {
            await samplesFlowHandler({ bot, rateLimiter, authMiddleware })(req, res)
        })
    )
    adapterProvider.server.post(
        '/v1/blacklist',
        handleCtx(async (bot, req, res) => {
            await blacklistHandler({ bot, rateLimiter, authMiddleware })(req, res)
        })
    )

    httpServer(+PORT)
    logger.info({ port: PORT }, 'Server started successfully')

    // Manejar señales de terminación para cleanup
    const gracefulShutdown = (signal: string) => {
        logger.info({ signal }, 'Received shutdown signal')
        memoryMonitor.stop()
        process.exit(0)
    }

    process.on('SIGINT', () => gracefulShutdown('SIGINT'))
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
}

main().catch((error) => {
    logger.fatal({ error: error.message, stack: error.stack }, 'Fatal error during application startup')
    process.exit(1)
})
