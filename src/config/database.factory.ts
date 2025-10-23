import { MemoryDB } from '@builderbot/bot'
import { JsonFileDB } from '@builderbot/database-json'
import { MongoAdapter } from '@builderbot/database-mongo'
import { MysqlAdapter } from '@builderbot/database-mysql'
import { PostgreSQLAdapter } from '@builderbot/database-postgres'
import { logger } from '../utils/logger'

/**
 * Tipos de bases de datos soportadas
 */
export type DatabaseType = 'memory' | 'json' | 'mongo' | 'mysql' | 'postgres'

/**
 * Configuración para cada tipo de base de datos
 */
export interface DatabaseConfig {
    type: DatabaseType
    // Configuración para JSON
    jsonPath?: string
    // Configuración para MongoDB
    mongoUri?: string
    mongoDbName?: string
    // Configuración para MySQL
    mysqlHost?: string
    mysqlPort?: number
    mysqlUser?: string
    mysqlPassword?: string
    mysqlDatabase?: string
    // Configuración para PostgreSQL
    postgresHost?: string
    postgresPort?: number
    postgresUser?: string
    postgresPassword?: string
    postgresDatabase?: string
}

/**
 * Factory para crear instancias de bases de datos
 * Soporta: Memory, JSON, MongoDB, MySQL, PostgreSQL
 */
export class DatabaseFactory {
    /**
     * Crea y retorna una instancia de base de datos según la configuración
     */
    static createDatabase(
        config: DatabaseConfig
    ): MemoryDB | JsonFileDB | MongoAdapter | MysqlAdapter | PostgreSQLAdapter {
        logger.info({ type: config.type }, 'Creating database adapter')

        switch (config.type) {
            case 'memory':
                logger.info('Using Memory database (data will be lost on restart)')
                return new MemoryDB()

            case 'json':
                if (!config.jsonPath) {
                    throw new Error('JSON database requires jsonPath configuration')
                }
                logger.info({ path: config.jsonPath }, 'Using JSON file database')
                return new JsonFileDB({ filename: config.jsonPath })

            case 'mongo':
                if (!config.mongoUri) {
                    throw new Error('MongoDB requires mongoUri configuration')
                }
                logger.info(
                    {
                        uri: config.mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'),
                        dbName: config.mongoDbName
                    },
                    'Using MongoDB database'
                )
                return new MongoAdapter({
                    dbUri: config.mongoUri,
                    dbName: config.mongoDbName || 'whatsapp_bot'
                })

            case 'mysql':
                if (!config.mysqlHost || !config.mysqlUser || !config.mysqlDatabase) {
                    throw new Error('MySQL requires host, user, and database configuration')
                }
                logger.info(
                    {
                        host: config.mysqlHost,
                        port: config.mysqlPort || 3306,
                        database: config.mysqlDatabase,
                        user: config.mysqlUser
                    },
                    'Using MySQL database'
                )
                return new MysqlAdapter({
                    host: config.mysqlHost,
                    port: config.mysqlPort || 3306,
                    user: config.mysqlUser,
                    password: config.mysqlPassword || '',
                    database: config.mysqlDatabase
                })

            case 'postgres':
                if (!config.postgresHost || !config.postgresUser || !config.postgresDatabase) {
                    throw new Error('PostgreSQL requires host, user, and database configuration')
                }
                logger.info(
                    {
                        host: config.postgresHost,
                        port: config.postgresPort || 5432,
                        database: config.postgresDatabase,
                        user: config.postgresUser
                    },
                    'Using PostgreSQL database'
                )
                return new PostgreSQLAdapter({
                    host: config.postgresHost,
                    port: config.postgresPort || 5432,
                    user: config.postgresUser,
                    password: config.postgresPassword || '',
                    database: config.postgresDatabase
                })

            default:
                throw new Error(`Unsupported database type: ${config.type}`)
        }
    }

    /**
     * Crea configuración de base de datos desde variables de entorno
     */
    static fromEnv(): DatabaseConfig {
        const type = (process.env.DB_TYPE || 'memory').toLowerCase() as DatabaseType

        const config: DatabaseConfig = { type }

        // Configuración según el tipo
        switch (type) {
            case 'json':
                config.jsonPath = process.env.DB_JSON_PATH || './db.json'
                break

            case 'mongo':
                config.mongoUri = process.env.DB_MONGO_URI
                config.mongoDbName = process.env.DB_MONGO_NAME
                break

            case 'mysql':
                config.mysqlHost = process.env.DB_MYSQL_HOST
                config.mysqlPort = process.env.DB_MYSQL_PORT ? parseInt(process.env.DB_MYSQL_PORT) : 3306
                config.mysqlUser = process.env.DB_MYSQL_USER
                config.mysqlPassword = process.env.DB_MYSQL_PASSWORD
                config.mysqlDatabase = process.env.DB_MYSQL_DATABASE
                break

            case 'postgres':
                config.postgresHost = process.env.DB_POSTGRES_HOST
                config.postgresPort = process.env.DB_POSTGRES_PORT ? parseInt(process.env.DB_POSTGRES_PORT) : 5432
                config.postgresUser = process.env.DB_POSTGRES_USER
                config.postgresPassword = process.env.DB_POSTGRES_PASSWORD
                config.postgresDatabase = process.env.DB_POSTGRES_DATABASE
                break

            case 'memory':
                // No requiere configuración adicional
                break
        }

        return config
    }
}
