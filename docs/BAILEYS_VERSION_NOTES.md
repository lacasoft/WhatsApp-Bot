# Notas sobre Versiones de @builderbot/provider-baileys

## Resumen

Este proyecto usa `@builderbot/provider-baileys@1.3.4` (versión actualizada y funcionando correctamente).

## Versiones Probadas

### ✅ Versión 1.3.4 (ACTUAL - RECOMENDADA)

**Estado**: ✅ Funciona correctamente

**Configuración**:
```typescript
const adapterProvider = createProvider(Provider, {
    name: 'bot',
    gifPlayback: false,
    usePairingCode: false,      // false = usa QR code
    phoneNumber: null,
    useBaileysStore: true,       // IMPORTANTE: debe ser true
    groupsIgnore: false,
    readStatus: false
})
```

**Características**:
- ✅ Genera código QR correctamente
- ✅ Guarda el QR como archivo de imagen (`bot.qr.png`)
- ✅ Conexión estable a WhatsApp
- ✅ Soporta más funcionalidades modernas

**Comportamiento**:
- El QR se guarda como archivo `bot.qr.png` en el directorio raíz
- Muestra mensaje temporal `⚡⚡ ERROR AUTH ⚡⚡ undefined` durante la conexión inicial (es normal)
- El QR se actualiza automáticamente cada minuto

### ✅ Versión 1.1.6 (FUNCIONA - LEGACY)

**Estado**: Funciona correctamente pero es versión antigua

**Configuración**:
```typescript
const adapterProvider = createProvider(Provider)
```

**Características**:
- Genera código QR en consola como arte ASCII
- Muestra mensaje "⚡⚡ ACTION REQUIRED ⚡⚡"
- Menos funcionalidades que v1.3.4

**Desventajas**:
- Versión antigua sin actualizaciones recientes
- Menos features que la versión 1.3.x

### ❌ Versión 1.3.2-y.0 (NO PROBADA COMPLETAMENTE)

**Estado**: No probada después de los cambios

Esta es una versión beta/desarrollo que estaba instalada inicialmente. Se cambió a 1.1.6 estable.

## Recomendación

**✅ Usar la versión 1.3.4** (actualmente instalada y funcionando)

La versión 1.3.4 funciona correctamente con la configuración apropiada.

## Configuración del Proyecto

**package.json**:
```json
{
  "dependencies": {
    "@builderbot/bot": "1.3.4",
    "@builderbot/provider-baileys": "1.3.4"
  }
}
```

## Intentar Actualizar en el Futuro

Si deseas intentar actualizar a una versión más reciente:

1. Actualiza las versiones:
   ```bash
   npm install @builderbot/bot@latest @builderbot/provider-baileys@latest
   ```

2. Revisa la documentación oficial:
   - https://builderbot.vercel.app/
   - https://github.com/builderbot-io/

3. Prueba la generación de QR:
   ```bash
   npm run dev:no-watch
   ```

4. Si no funciona, revierte a 1.1.6:
   ```bash
   npm install @builderbot/bot@1.1.6 @builderbot/provider-baileys@1.1.6
   ```

## Dependencias Relacionadas

Asegúrate de que estas dependencias también estén en versiones compatibles:

- `@builderbot/database-json`: ^1.3.4
- `@builderbot/database-mongo`: ^1.3.4
- `@builderbot/database-mysql`: ^1.3.4
- `@builderbot/database-postgres`: ^1.3.4

Estas versiones de database funcionan correctamente con provider-baileys 1.1.6.

## Fecha de Última Actualización

22 de Octubre de 2025
