# WhatsApp Bot - Baileys

Bot de WhatsApp profesional construido con BuilderBot y el proveedor Baileys. Incluye API REST segura, monitoreo de memoria, sistema multi-base de datos y flujos conversacionales personalizables.

## Características

### Core Features
- ✅ Bot conversacional de WhatsApp con flujos personalizables
- ✅ Soporte multi-base de datos (Memory, JSON, MongoDB, MySQL, PostgreSQL)
- ✅ API REST segura con autenticación API Key/Secret
- ✅ Monitoreo de memoria con garbage collection automático
- ✅ Soporte para envío de multimedia (imágenes, videos, audio, archivos)
- ✅ Sistema de blacklist para números bloqueados

### Seguridad y Calidad
- ✅ **Rate Limiting** - Protección contra abuso del API
- ✅ **Autenticación robusta** - Middleware de seguridad con API Key/Secret
- ✅ **Validación de entrada** - Sanitización de datos y validación de esquemas
- ✅ **Manejo de errores** - Sistema completo de manejo de excepciones

### Desarrollo y Monitoreo
- ✅ **Logging estructurado** - Pino para logs profesionales con múltiples contextos
- ✅ **Health Check** - Endpoints de monitoreo y estadísticas
- ✅ **Testing completo** - Jest con 121 tests y cobertura completa
- ✅ **Linting y Formateo** - ESLint y Prettier para calidad de código
- ✅ **TypeScript estricto** - Tipado fuerte con configuración estricta
- ✅ **Docker multi-stage** - Imagen optimizada para producción
- ✅ **Hot-reload** - Desarrollo ágil con nodemon

## Requisitos Previos

- Node.js 20+ o 23+
- npm o yarn
- Base de datos (opcional, según configuración):
  - MongoDB, MySQL o PostgreSQL para producción
  - Memory/JSON para desarrollo
- Docker (opcional, para deployment)

> **ℹ️ Versiones**: Este proyecto usa `@builderbot/bot@1.1.6` y `@builderbot/provider-baileys@1.1.6`. Ver [docs/BAILEYS_VERSION_NOTES.md](docs/BAILEYS_VERSION_NOTES.md) para detalles sobre la configuración y versiones.

## Instalación

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd base-ts-baileys-memory
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

Crea un archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Edita el archivo `.env` y configura tus credenciales. Variables principales:

```env
# Server Configuration
PORT=3008
NODE_ENV=development

# API Security
API_KEY=tu-api-key-segura
API_SECRET=tu-api-secret-segura

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# Logging
LOG_LEVEL=debug

# Database Configuration
DB_TYPE=memory  # Opciones: memory, json, mongo, mysql, postgres

# Bot Configuration
BOT_USE_PAIRING_CODE=false  # false = usa QR code
BOT_MAX_RECONNECT_ATTEMPTS=5
BOT_QR_TIMEOUT_MS=60000

# Memory Management
MEMORY_LIMIT_MB=500
MEMORY_CHECK_INTERVAL_MS=300000
```

> Ver [.env.example](.env.example) para todas las opciones disponibles.

⚠️ **IMPORTANTE**: Usa credenciales seguras en producción. Nunca compartas tu archivo `.env`.

### Configuración de Base de Datos

Por defecto, el proyecto usa almacenamiento en memoria. Para configurar otras bases de datos, consulta [docs/DATABASE.md](docs/DATABASE.md).

## Uso

### Desarrollo

Ejecuta el bot en modo desarrollo con hot-reload:

```bash
npm run dev
```

Si encuentras el error `ENOSPC: System limit for number of file watchers reached`, usa el script sin hot-reload:

```bash
npm run dev:no-watch
```

O aumenta el límite de file watchers del sistema:

```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

El servidor iniciará en `http://localhost:3008` (o el puerto configurado).

### Conectar WhatsApp

Después de iniciar la aplicación, el código QR se generará automáticamente:

1. **Busca el archivo `bot.qr.png`** en el directorio raíz del proyecto
2. **Abre la imagen** con cualquier visor de imágenes
3. **Escanea el QR** con WhatsApp:
   - Abre WhatsApp en tu teléfono
   - Ve a Configuración → Dispositivos vinculados
   - Toca "Vincular un dispositivo"
   - Escanea el código QR de la imagen

El QR se actualiza cada minuto. Si expira, se generará uno nuevo automáticamente.

> **Nota**: Verás el mensaje `⚡⚡ ERROR AUTH ⚡⚡` durante el proceso de conexión inicial. Esto es normal y desaparecerá una vez que escanees el QR.

### Producción

1. **Compilar el proyecto**

```bash
npm run build
```

2. **Iniciar el servidor**

```bash
npm start
```

### Con Docker

1. **Construir la imagen**

```bash
docker build -t whatsapp-bot .
```

2. **Ejecutar el contenedor**

```bash
docker run -d \
  -p 3008:3008 \
  -e PORT=3008 \
  -e API_KEY=tu-api-key \
  -e API_SECRET=tu-api-secret \
  --name whatsapp-bot \
  whatsapp-bot
```

## Estructura del Proyecto

```
base-ts-baileys-memory/
├── src/
│   ├── app.ts                          # Aplicación principal y configuración
│   ├── config/
│   │   └── database.factory.ts         # Factory para crear adaptadores de BD
│   ├── flows/                          # Flujos conversacionales
│   │   ├── welcome.flow.ts             # Flujo de bienvenida
│   │   ├── documentation.flow.ts       # Flujo de documentación
│   │   ├── register.flow.ts            # Flujo de registro
│   │   ├── samples.flow.ts             # Flujo de ejemplos multimedia
│   │   └── index.ts                    # Exportaciones de flows
│   ├── middleware/
│   │   ├── auth.middleware.ts          # Middleware de autenticación
│   │   └── rate-limit.middleware.ts    # Middleware de rate limiting
│   ├── services/                       # Servicios de negocio
│   │   ├── health.service.ts           # Health check y monitoreo
│   │   ├── messages.service.ts         # Envío de mensajes
│   │   ├── register.service.ts         # Flujo de registro
│   │   ├── samples.service.ts          # Flujo de ejemplos
│   │   ├── blacklist.service.ts        # Gestión de blacklist
│   │   └── index.ts                    # Exportaciones
│   ├── types/
│   │   └── bot.types.ts                # Tipos TypeScript del bot
│   ├── utils/
│   │   ├── logger.ts                   # Logger con Pino
│   │   ├── messages.ts                 # Sistema centralizado de mensajes
│   │   ├── memory-monitor.ts           # Monitor de memoria
│   │   └── env.validator.ts            # Validación de variables de entorno
│   └── validators/
│       └── request.validator.ts        # Validadores de entrada
├── test/                               # Tests unitarios completos
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   └── validators/
├── assets/
│   └── sample.png                      # Recursos multimedia
├── docs/
│   ├── DATABASE.md                     # Guía de configuración de bases de datos
│   └── BAILEYS_VERSION_NOTES.md        # Notas sobre versiones de Baileys
├── dist/                               # Código compilado (generado)
├── .env.example                        # Ejemplo de configuración
├── API_DOCUMENTATION.md                # Documentación completa del API
├── Dockerfile                          # Configuración Docker multi-stage
├── jest.config.js                      # Configuración Jest
├── tsconfig.json                       # Configuración TypeScript estricta
├── rollup.config.js                    # Configuración Rollup
├── nodemon.json                        # Configuración Nodemon
├── .eslintrc.json                      # Configuración ESLint
├── .prettierrc                         # Configuración Prettier
└── package.json                        # Dependencias y scripts
```

## Flujos Conversacionales

El bot incluye los siguientes flujos predefinidos:

### 1. **welcomeFlow**
- **Trigger**: 'hi', 'hello', 'hola'
- **Función**: Mensaje de bienvenida y redirección a documentación

### 2. **registerFlow**
- **Trigger**: Evento 'REGISTER_FLOW'
- **Función**: Captura nombre y edad del usuario

### 3. **fullSamplesFlow**
- **Trigger**: 'samples' o evento 'SAMPLES'
- **Función**: Envía ejemplos de multimedia (imagen, video, audio, PDF)

## API REST

Consulta [API_DOCUMENTATION.md](API_DOCUMENTATION.md) para documentación completa de los endpoints.

### Endpoints Disponibles

#### Monitoreo (Sin autenticación)
- `GET /health` - Health check y estado del servidor
- `GET /stats/memory` - Estadísticas de uso de memoria
- `POST /stats/gc` - Forzar garbage collection (requiere `--expose-gc`)

#### API v1 (Requiere autenticación)
- `POST /v1/messages` - Enviar mensajes de WhatsApp
- `POST /v1/register` - Disparar flujo de registro
- `POST /v1/samples` - Enviar ejemplos multimedia
- `POST /v1/blacklist` - Gestionar lista negra de números

### Health Check

El endpoint `/health` no requiere autenticación y devuelve información del estado del servidor:

```bash
curl http://localhost:3008/health
```

Respuesta:
```json
{
  "status": "ok",
  "timestamp": "2025-10-19T12:00:00.000Z",
  "uptime": 123.45,
  "environment": "development",
  "rateLimiter": {
    "totalClients": 5,
    "activeRequests": 12
  }
}
```

### Autenticación

Todos los endpoints de la API (excepto `/health`) requieren headers de autenticación:

```bash
x-api-key: tu-api-key
x-api-secret: tu-api-secret
```

### Ejemplo de Uso

```bash
curl -X POST http://localhost:3008/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: tu-api-key" \
  -H "x-api-secret: tu-api-secret" \
  -d '{
    "number": "+1234567890",
    "message": "Hola desde el API!"
  }'
```

## Scripts Disponibles

```bash
# Desarrollo con hot-reload (requiere file watchers)
npm run dev

# Desarrollo sin hot-reload (no requiere file watchers)
npm run dev:no-watch

# Compilar proyecto
npm run build

# Iniciar en producción
npm start

# Linting y Formateo
npm run lint              # Ejecutar ESLint
npm run lint:fix          # Ejecutar ESLint y corregir automáticamente
npm run format            # Formatear código con Prettier
npm run format:check      # Verificar formato sin modificar archivos

# Testing
npm test                  # Ejecutar todos los tests
npm run test:watch        # Tests en modo watch
npm run test:coverage     # Tests con reporte de cobertura
```

## Características Avanzadas

### Sistema Multi-Base de Datos

Soporta múltiples tipos de bases de datos configurables mediante variables de entorno. Ver [docs/DATABASE.md](docs/DATABASE.md) para detalles completos.

**Bases de datos soportadas:**
- **Memory** - Desarrollo rápido, datos en memoria (por defecto)
- **JSON** - Persistencia simple en archivo local
- **MongoDB** - Base de datos NoSQL escalable
- **MySQL** - Base de datos relacional robusta
- **PostgreSQL** - Base de datos relacional avanzada

```env
DB_TYPE=memory  # Cambiar a: json, mongo, mysql, postgres
```

### Monitoreo de Memoria

Sistema automático de monitoreo y gestión de memoria:

- **Detección automática** de uso de memoria excesivo
- **Garbage collection automático** cuando se supera el umbral
- **Estadísticas en tiempo real** vía endpoint `/stats/memory`
- **Alertas en logs** cuando la memoria está alta

Configuración:
```env
MEMORY_LIMIT_MB=500              # Límite antes de forzar GC
MEMORY_CHECK_INTERVAL_MS=300000  # Intervalo de verificación (5 min)
```

### Rate Limiting

Protección automática contra abuso del API. Configurable mediante variables de entorno:

- `RATE_LIMIT_MAX_REQUESTS`: Máximo de peticiones por ventana (default: 100)
- `RATE_LIMIT_WINDOW_MS`: Ventana de tiempo en milisegundos (default: 60000)

Cuando se excede el límite, el servidor responde con:
- Status: `429 Too Many Requests`
- Header `Retry-After`: Segundos hasta que se pueda reintentar
- Headers informativos: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

### Logging Estructurado

Sistema de logging con Pino que proporciona:

- **Logs en desarrollo**: Formato legible y colorizado con pino-pretty
- **Logs en producción**: JSON estructurado para parsing
- **Contextos separados**: HTTP, Bot, Auth, Validation, Database
- **Niveles configurables**: debug, info, warn, error, fatal (vía `LOG_LEVEL`)

Ejemplo de logs:
```
[12:00:00] INFO (HTTP): Sending message
    number: "+1234567890"
    hasMedia: false
[12:00:01] INFO (HTTP): Message sent successfully
    number: "+1234567890"
    duration: 1234
```

### Testing

Suite completa de tests unitarios con Jest:

```bash
npm test                 # Ejecutar todos los tests
npm run test:watch       # Modo watch para desarrollo
npm run test:coverage    # Generar reporte de cobertura
```

**Cobertura actual**: 121 tests pasando ✅
- Validadores de entrada y variables de entorno
- Middleware de autenticación y rate limiting
- Monitor de memoria
- Sistema de mensajes centralizado
- Tipos TypeScript del bot
- Servicios y handlers del API

### Calidad de Código

El proyecto incluye herramientas de linting y formateo para mantener la calidad del código:

**ESLint**: Análisis estático de código TypeScript
- Reglas de TypeScript estrictas
- Detección de código no utilizado
- Advertencias sobre uso de `any`
- Integración con Prettier

**Prettier**: Formateo automático de código
- Consistencia en el estilo de código
- Configuración personalizada en [.prettierrc](.prettierrc)
- Integrado con ESLint para evitar conflictos

```bash
npm run lint            # Verificar código con ESLint
npm run lint:fix        # Corregir problemas automáticamente
npm run format          # Formatear todo el código
npm run format:check    # Verificar formato sin modificar
```

## Seguridad

El proyecto implementa múltiples capas de seguridad:

### Autenticación y Autorización
- ✅ Autenticación obligatoria en todos los endpoints del API
- ✅ Middleware de autenticación con API Key/Secret
- ✅ Logging de intentos de autenticación fallidos

### Protección de Datos
- ✅ Validación robusta de entrada de datos
- ✅ Sanitización de números de teléfono
- ✅ Validación de URLs (solo http/https permitidos)
- ✅ Manejo de errores sin exposición de detalles internos

### Protección contra Ataques
- ✅ Rate limiting para prevenir abuso y DDoS
- ✅ Headers de seguridad en respuestas
- ✅ Validación de tipos de datos con TypeScript estricto

### Infraestructura
- ✅ Usuario no privilegiado en Docker
- ✅ Variables de entorno para secretos
- ✅ Archivo `.gitignore` configurado para no exponer `.env`

### Recomendaciones de Producción

1. **Credenciales**: Usa credenciales fuertes, únicas y aleatorias
2. **HTTPS**: Implementa HTTPS en producción (nunca HTTP)
3. **Rotación**: Rota las credenciales periódicamente (cada 90 días)
4. **Monitoreo**: Revisa logs regularmente para detectar anomalías
5. **Actualizaciones**: Mantén las dependencias actualizadas
6. **Base de datos**: Usa PostgreSQL o MongoDB en producción, no Memory/JSON
7. **Firewall**: Configura firewall para limitar acceso al servidor
8. **Backups**: Implementa backups automáticos de la base de datos

## Tecnologías

### Core
- [BuilderBot](https://builderbot.vercel.app/) - Framework para bots de WhatsApp
- [Baileys](https://github.com/WhiskeySockets/Baileys) - Biblioteca WhatsApp Web API
- [TypeScript](https://www.typescriptlang.org/) - Tipado estático y desarrollo type-safe

### Build y Desarrollo
- [Rollup](https://rollupjs.org/) - Module bundler optimizado
- [Nodemon](https://nodemon.io/) - Hot-reload para desarrollo
- [tsx](https://github.com/esbuild-kit/tsx) - TypeScript execution

### Calidad de Código
- [ESLint](https://eslint.org/) - Linter para TypeScript
- [Prettier](https://prettier.io/) - Formateador de código
- [Jest](https://jestjs.io/) - Testing framework con 121 tests

### Infraestructura
- [Pino](https://getpino.io/) - Logger de alto rendimiento
- [Docker](https://www.docker.com/) - Containerización multi-stage
- [Jimp](https://github.com/jimp-dev/jimp) - Procesamiento de imágenes para QR

### Bases de Datos
- [MemoryDB](https://builderbot.vercel.app/) - Almacenamiento en memoria
- [JSON Database](https://builderbot.vercel.app/) - Persistencia en archivo
- [MongoDB](https://www.mongodb.com/) - Base de datos NoSQL
- [MySQL](https://www.mysql.com/) - Base de datos relacional
- [PostgreSQL](https://www.postgresql.org/) - Base de datos relacional avanzada

## Documentación Adicional

- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Documentación completa del API REST
- [docs/DATABASE.md](docs/DATABASE.md) - Guía de configuración de bases de datos
- [docs/BAILEYS_VERSION_NOTES.md](docs/BAILEYS_VERSION_NOTES.md) - Notas sobre versiones de Baileys

## Licencia

ISC

## Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Ejecuta los tests (`npm test`)
4. Ejecuta el linter (`npm run lint`)
5. Haz commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
6. Push a la rama (`git push origin feature/AmazingFeature`)
7. Abre un Pull Request

### Reportar Problemas

Si encuentras un bug o tienes una sugerencia, por favor abre un [issue](../../issues) con:
- Descripción clara del problema o sugerencia
- Pasos para reproducir (si es un bug)
- Versión de Node.js y sistema operativo
- Logs relevantes

---

**Desarrollado con ❤️ usando BuilderBot y TypeScript**