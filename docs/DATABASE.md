# Configuración de Bases de Datos

Este proyecto soporta múltiples tipos de bases de datos configurables mediante variables de entorno.

## Bases de Datos Soportadas

- **Memory** (por defecto) - Almacenamiento en memoria, los datos se pierden al reiniciar
- **JSON** - Almacenamiento en archivo JSON local
- **MongoDB** - Base de datos NoSQL
- **MySQL** - Base de datos relacional
- **PostgreSQL** - Base de datos relacional

## Configuración

### 1. Memory Database (Por Defecto)

No requiere configuración adicional. Los datos se almacenan en memoria y se pierden al reiniciar el servidor.

```env
DB_TYPE=memory
```

**Ventajas:**
- No requiere instalación de dependencias externas
- Rápido para desarrollo y pruebas
- Sin configuración

**Desventajas:**
- Los datos se pierden al reiniciar
- No apropiado para producción

---

### 2. JSON Database

Almacena los datos en un archivo JSON local.

```env
DB_TYPE=json
DB_JSON_PATH=./db.json
```

**Ventajas:**
- Persistencia de datos
- Fácil de inspeccionar y depurar
- No requiere servidor de base de datos

**Desventajas:**
- No apropiado para alto volumen de datos
- Puede tener problemas de concurrencia
- Rendimiento limitado

---

### 3. MongoDB

Base de datos NoSQL orientada a documentos.

```env
DB_TYPE=mongo
DB_MONGO_URI=mongodb://localhost:27017
DB_MONGO_NAME=whatsapp_bot
```

**Con autenticación:**
```env
DB_MONGO_URI=mongodb://username:password@localhost:27017
DB_MONGO_NAME=whatsapp_bot
```

**MongoDB Atlas (Cloud):**
```env
DB_MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/
DB_MONGO_NAME=whatsapp_bot
```

**Ventajas:**
- Escalable
- Flexible (esquema dinámico)
- Excelente para datos no estructurados

**Instalación local:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS
brew install mongodb-community

# Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

### 4. MySQL

Base de datos relacional de código abierto.

```env
DB_TYPE=mysql
DB_MYSQL_HOST=localhost
DB_MYSQL_PORT=3306
DB_MYSQL_USER=root
DB_MYSQL_PASSWORD=your-password
DB_MYSQL_DATABASE=whatsapp_bot
```

**Ventajas:**
- Muy popular y bien documentado
- Excelente rendimiento para datos estructurados
- Transacciones ACID

**Instalación local:**
```bash
# Ubuntu/Debian
sudo apt-get install mysql-server

# macOS
brew install mysql

# Docker
docker run -d -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=your-password \
  -e MYSQL_DATABASE=whatsapp_bot \
  --name mysql mysql:latest
```

**Crear la base de datos:**
```sql
CREATE DATABASE whatsapp_bot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### 5. PostgreSQL

Base de datos relacional de código abierto avanzado.

```env
DB_TYPE=postgres
DB_POSTGRES_HOST=localhost
DB_POSTGRES_PORT=5432
DB_POSTGRES_USER=postgres
DB_POSTGRES_PASSWORD=your-password
DB_POSTGRES_DATABASE=whatsapp_bot
```

**Ventajas:**
- Muy robusto y confiable
- Soporte para tipos de datos avanzados
- Excelente para aplicaciones empresariales

**Instalación local:**
```bash
# Ubuntu/Debian
sudo apt-get install postgresql

# macOS
brew install postgresql

# Docker
docker run -d -p 5432:5432 \
  -e POSTGRES_PASSWORD=your-password \
  -e POSTGRES_DB=whatsapp_bot \
  --name postgres postgres:latest
```

**Crear la base de datos:**
```sql
CREATE DATABASE whatsapp_bot WITH ENCODING 'UTF8';
```

---

## Recomendaciones por Entorno

### Desarrollo
```env
DB_TYPE=memory
# o
DB_TYPE=json
DB_JSON_PATH=./data/dev.json
```

### Pruebas/QA
```env
DB_TYPE=json
DB_JSON_PATH=./data/test.json
# o
DB_TYPE=mongo
DB_MONGO_URI=mongodb://localhost:27017
DB_MONGO_NAME=whatsapp_bot_test
```

### Producción
```env
# Opción 1: MongoDB (recomendado para flexibilidad)
DB_TYPE=mongo
DB_MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/
DB_MONGO_NAME=whatsapp_bot_prod

# Opción 2: PostgreSQL (recomendado para datos estructurados)
DB_TYPE=postgres
DB_POSTGRES_HOST=your-db-host.com
DB_POSTGRES_PORT=5432
DB_POSTGRES_USER=app_user
DB_POSTGRES_PASSWORD=strong-password
DB_POSTGRES_DATABASE=whatsapp_bot_prod

# Opción 3: MySQL
DB_TYPE=mysql
DB_MYSQL_HOST=your-db-host.com
DB_MYSQL_PORT=3306
DB_MYSQL_USER=app_user
DB_MYSQL_PASSWORD=strong-password
DB_MYSQL_DATABASE=whatsapp_bot_prod
```

---

## Migración entre Bases de Datos

Si necesitas cambiar de una base de datos a otra:

1. **Exporta los datos** de la base de datos actual
2. **Cambia** la configuración en `.env`
3. **Reinicia** el servidor
4. **Importa** los datos a la nueva base de datos (si es necesario)

---

## Solución de Problemas

### Error de conexión a MongoDB
```
Error: MongoDB requires mongoUri configuration
```
**Solución:** Verifica que `DB_MONGO_URI` esté configurado correctamente en tu `.env`

### Error de conexión a MySQL/PostgreSQL
```
Error: MySQL/PostgreSQL requires host, user, and database configuration
```
**Solución:** Asegúrate de que todas las variables requeridas estén configuradas:
- `DB_MYSQL_HOST` / `DB_POSTGRES_HOST`
- `DB_MYSQL_USER` / `DB_POSTGRES_USER`
- `DB_MYSQL_DATABASE` / `DB_POSTGRES_DATABASE`

### La base de datos no persiste los datos
**Solución:** Si estás usando `DB_TYPE=memory`, los datos no se persisten. Cambia a `json`, `mongo`, `mysql` o `postgres`.

---

## Seguridad

⚠️ **IMPORTANTE:**

1. **Nunca** commits tu archivo `.env` al repositorio
2. **Usa contraseñas fuertes** para bases de datos en producción
3. **Limita el acceso** de red a tu base de datos
4. **Usa SSL/TLS** para conexiones de base de datos en producción
5. **Haz backups regulares** de tu base de datos

---

## Logs

El sistema registra información sobre la base de datos seleccionada al iniciar:

```
{"level":"info","type":"memory","msg":"Creating database adapter"}
{"level":"info","msg":"Using Memory database (data will be lost on restart)"}
```

Revisa los logs para confirmar que se está usando la base de datos correcta.
