# API Documentation

## Autenticación

Todos los endpoints (excepto `/health`) requieren autenticación mediante headers:

```
x-api-key: your-api-key
x-api-secret: your-api-secret
```

Las credenciales se configuran en el archivo `.env`:

```bash
API_KEY=your-api-key-here
API_SECRET=your-api-secret-here
```

## Códigos de respuesta

- `200` - Operación exitosa
- `400` - Error de validación (datos de entrada incorrectos)
- `401` - Headers de autenticación faltantes
- `403` - Credenciales inválidas
- `429` - Demasiadas peticiones (rate limit excedido)
- `500` - Error interno del servidor

## Rate Limiting

Todos los endpoints están protegidos con rate limiting:
- **Límite**: 100 peticiones por ventana (configurable)
- **Ventana**: 60 segundos (configurable)

Cuando se excede el límite, recibirás un error `429` con:
```json
{
  "status": "error",
  "message": "Too many requests, please try again later",
  "retryAfter": "45 seconds"
}
```

Headers de rate limiting incluidos en cada respuesta:
- `X-RateLimit-Limit`: Límite máximo de peticiones
- `X-RateLimit-Remaining`: Peticiones restantes
- `X-RateLimit-Reset`: Timestamp cuando se reinicia el contador
- `Retry-After`: (solo en 429) Segundos hasta poder reintentar

---

## Endpoints

### 0. Health Check

Verifica el estado del servidor. **No requiere autenticación**.

**URL**: `GET /health`

**Headers**: Ninguno requerido

**Respuesta exitosa** (200):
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

**Ejemplo con curl**:
```bash
curl http://localhost:3008/health
```

---

### 1. Estadísticas de memoria

Obtiene estadísticas del uso de memoria del proceso. **No requiere autenticación**.

**URL**: `GET /stats/memory`

**Headers**: Ninguno requerido

**Respuesta exitosa** (200):
```json
{
  "status": "ok",
  "monitoring": true,
  "heapUsedMB": 45,
  "heapTotalMB": 128,
  "rssMB": 156,
  "externalMB": 2,
  "arrayBuffersMB": 0,
  "timestamp": "2025-10-20T12:00:00.000Z"
}
```

**Campos de respuesta**:
- `monitoring`: Indica si el monitor está activo
- `heapUsedMB`: Memoria heap utilizada en MB
- `heapTotalMB`: Memoria heap total asignada en MB
- `rssMB`: Resident Set Size - memoria total del proceso en MB
- `externalMB`: Memoria externa (C++ objects) en MB
- `arrayBuffersMB`: Memoria de ArrayBuffers en MB
- `timestamp`: Fecha y hora de la medición

**Ejemplo con curl**:
```bash
curl http://localhost:3008/stats/memory
```

---

### 2. Forzar Garbage Collection

Fuerza la ejecución del garbage collector (solo disponible si Node.js se inició con `--expose-gc`). **No requiere autenticación**.

**URL**: `POST /stats/gc`

**Headers**: Ninguno requerido

**Respuesta exitosa** (200):
```json
{
  "status": "ok",
  "message": "Garbage collection triggered",
  "heapUsedMB": 32,
  "heapTotalMB": 128,
  "rssMB": 142,
  "externalMB": 2,
  "arrayBuffersMB": 0,
  "timestamp": "2025-10-20T12:00:00.000Z"
}
```

**Respuesta si GC no está disponible** (503):
```json
{
  "status": "unavailable",
  "message": "GC not available - run with --expose-gc",
  "heapUsedMB": 45,
  "heapTotalMB": 128,
  "rssMB": 156,
  "externalMB": 2,
  "arrayBuffersMB": 0,
  "timestamp": "2025-10-20T12:00:00.000Z"
}
```

**Ejemplo con curl**:
```bash
curl -X POST http://localhost:3008/stats/gc
```

**Nota**: Para habilitar GC manual, ejecuta Node.js con la bandera `--expose-gc`:
```bash
node --expose-gc dist/app.js
```

---

### 3. Enviar mensaje

Envía un mensaje de WhatsApp a un número específico.

**URL**: `POST /v1/messages`

**Headers**:
```
Content-Type: application/json
x-api-key: your-api-key
x-api-secret: your-api-secret
```

**Body**:
```json
{
  "number": "+1234567890",
  "message": "Hello, this is a test message",
  "urlMedia": "https://example.com/image.jpg"  // Opcional
}
```

**Validaciones**:
- `number`: Requerido, formato internacional válido (+1234567890)
- `message`: Requerido, no puede estar vacío
- `urlMedia`: Opcional, debe ser una URL válida si se proporciona

**Respuesta exitosa** (200):
```json
{
  "status": "success",
  "message": "Message sent successfully"
}
```

**Ejemplo con curl**:
```bash
curl -X POST http://localhost:3008/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -H "x-api-secret: your-api-secret" \
  -d '{
    "number": "+1234567890",
    "message": "Hello World"
  }'
```

---

### 4. Disparar flujo de registro

Inicia el flujo de registro para un número específico.

**URL**: `POST /v1/register`

**Headers**:
```
Content-Type: application/json
x-api-key: your-api-key
x-api-secret: your-api-secret
```

**Body**:
```json
{
  "number": "+1234567890",
  "name": "John Doe"
}
```

**Validaciones**:
- `number`: Requerido, formato internacional válido
- `name`: Requerido, entre 1-100 caracteres

**Respuesta exitosa** (200):
```json
{
  "status": "success",
  "message": "Register flow triggered"
}
```

**Ejemplo con curl**:
```bash
curl -X POST http://localhost:3008/v1/register \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -H "x-api-secret: your-api-secret" \
  -d '{
    "number": "+1234567890",
    "name": "John Doe"
  }'
```

---

### 5. Disparar flujo de ejemplos

Envía ejemplos multimedia al número especificado.

**URL**: `POST /v1/samples`

**Headers**:
```
Content-Type: application/json
x-api-key: your-api-key
x-api-secret: your-api-secret
```

**Body**:
```json
{
  "number": "+1234567890",
  "name": "John Doe"
}
```

**Validaciones**:
- `number`: Requerido, formato internacional válido
- `name`: Requerido, entre 1-100 caracteres

**Respuesta exitosa** (200):
```json
{
  "status": "success",
  "message": "Samples flow triggered"
}
```

---

### 6. Gestionar blacklist

Agrega o quita números de la lista negra.

**URL**: `POST /v1/blacklist`

**Headers**:
```
Content-Type: application/json
x-api-key: your-api-key
x-api-secret: your-api-secret
```

**Body**:
```json
{
  "number": "+1234567890",
  "intent": "add"  // o "remove"
}
```

**Validaciones**:
- `number`: Requerido, formato internacional válido
- `intent`: Requerido, debe ser "add" o "remove"

**Respuesta exitosa** (200):
```json
{
  "status": "success",
  "number": "+1234567890",
  "intent": "add",
  "message": "Number added to blacklist"
}
```

**Ejemplo con curl**:
```bash
# Agregar a blacklist
curl -X POST http://localhost:3008/v1/blacklist \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -H "x-api-secret: your-api-secret" \
  -d '{
    "number": "+1234567890",
    "intent": "add"
  }'

# Quitar de blacklist
curl -X POST http://localhost:3008/v1/blacklist \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -H "x-api-secret: your-api-secret" \
  -d '{
    "number": "+1234567890",
    "intent": "remove"
  }'
```

---

## Respuestas de error

### Error de autenticación (401)
```json
{
  "status": "error",
  "message": "Missing authentication headers: x-api-key and x-api-secret are required"
}
```

### Credenciales inválidas (403)
```json
{
  "status": "error",
  "message": "Invalid API credentials"
}
```

### Error de validación (400)
```json
{
  "status": "error",
  "message": "Invalid phone number format"
}
```

### Error interno (500)
```json
{
  "status": "error",
  "message": "Internal server error"
}
```

---

## Seguridad

1. **Nunca compartas tus credenciales**: Mantén tu `API_KEY` y `API_SECRET` seguros
2. **Usa HTTPS en producción**: Los headers viajan sin encriptar en HTTP
3. **Rota las credenciales periódicamente**: Cambia tus keys regularmente
4. **No incluyas el archivo .env en el repositorio**: Ya está en `.gitignore`
