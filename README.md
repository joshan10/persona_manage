# persona_manage — Backend con microservicios (SENA)

Backend de gestión de personal construido con **tres microservicios** independientes, autenticación propia con **JWT** y **OAuth 2.0 con Google**, y generación de **reportes en PDF**. Cada microservicio vive en su propia rama, tiene su propio `package.json` y se despliega por separado.

> **Alcance:** el ingreso con **Facebook** quedó fuera de alcance por decisión del proyecto; se implementa solo Google. El máximo alcanzable en la rúbrica es **93/100** (no se cubre B4, 7 pts).

---

## Arquitectura

```mermaid
flowchart LR
  RN["App React Native / Cliente"]
  AUTH["srv-autenticacion\nExpress · JWT · OAuth Google\nSupabase: authentication"]
  GES["srv-gestion\nExpress · CRUD personal\nSupabase: personal_management"]
  REP["srv-reportes\nExpress · PDFKit"]
  GOOGLE["Google OAuth 2.0"]
  EMAIL["EmailJS"]

  RN -->|"registro / login / OAuth"| AUTH
  AUTH -->|"correo de verificación"| EMAIL
  AUTH -->|"Authorization Code"| GOOGLE
  RN -->|"JWT"| GES
  RN -->|"JWT"| REP
  REP -->|"HTTPS + JWT\nGET /api/usuarios/informe"| GES
```

- **Autenticación** emite el JWT (HS256) y lo comparten los otros dos servicios con el mismo `JWT_SECRET`.
- **Gestión** expone el CRUD y un endpoint agregado (`/api/usuarios/informe`) para reportes.
- **Reportes** no tiene base de datos: consulta a gestión por HTTPS reenviando el JWT del usuario y dibuja el PDF con `pdfkit`.

---

## Servicios desplegados

| Rama | Servicio | Plataforma | URL pública |
| --- | --- | --- | --- |
| `srv-autenticacion` | Autenticación (puerto 3001) | Render | https://srv-autenticacion-7g67.onrender.com |
| `srv-gestion` | Gestión de personal (puerto 3000) | Render | https://srv-gestion-bchk.onrender.com |
| `srv-reportes` | Reportes PDF (puerto 3002) | Render | https://srv-reportes-cpzz.onrender.com |

Cada rama de servicio contiene **solo** su microservicio (no se fusionan entre sí ni en `main`).

---

## Requisitos

- Node.js **>= 20.12** (se usa `fetch` nativo).
- Cuenta de **Supabase** (PostgreSQL) con los esquemas `authentication` y `personal_management`.
- Credenciales de **Google Cloud** (OAuth 2.0) y de **EmailJS** para el correo de verificación.

---

## Instalación local

Cada servicio se ejecuta desde su propia rama:

```bash
git checkout srv-autenticacion
npm install
cp .env.example .env   # completar variables
npm start              # http://localhost:3001
```

```bash
git checkout srv-gestion
npm install
cp .env.example .env
npm start              # http://localhost:3000
```

```bash
git checkout srv-reportes
npm install
cp .env.example .env
npm start              # http://localhost:3002
```

> `srv-reportes` necesita `GESTION_BASE_URL` apuntando a `srv-gestion` y el mismo `JWT_SECRET` de autenticación.

---

## Variables de entorno

### Comunes

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development` / `production`. En producción se exigen las variables críticas. |
| `PORT` | Puerto del servicio (3001, 3000, 3002). |
| `LOG_LEVEL` | Nivel de logs (`info`, `error`, ...). |
| `JWT_SECRET` | Secreto HS256 **compartido por los tres servicios**. |
| `CORS_ORIGIN` | Origen permitido por CORS (`*` en la entrega). |

### `srv-autenticacion`

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena del pooler de Supabase (SSL). |
| `PG_SCHEMA` | `authentication`. |
| `PG_PREPARE` | `false` (recomendado para session/transaction pooler). |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `1h`). |
| `PUBLIC_BASE_URL` | URL pública del servicio; se usa para armar el enlace de verificación. |
| `APP_REDIRECT_URL` | Destino tras el callback de Google (`/api/auth/oauth/resultado` en la entrega). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Credenciales de Google OAuth. |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Envío del correo desde el backend. |

### `srv-gestion`

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena del pooler de Supabase (SSL). |
| `PG_SCHEMA` | `personal_management`. |
| `PG_PREPARE` | `false`. |

### `srv-reportes`

| Variable | Descripción |
| --- | --- |
| `GESTION_BASE_URL` | URL de `srv-gestion`. |
| `GESTION_TIMEOUT_MS` | Timeout de la llamada entre servicios (por defecto `45000`). |
| `GESTION_RETRIES` | Reintentos ante fallos transitorios (por defecto `2`). |

---

## Configuración externa

### Supabase

1. Crear el proyecto y los esquemas `authentication` y `personal_management` (nada en `public`).
2. Ejecutar los scripts de `parametrization/` en `main`:
   - `01_authentication.sql`
   - `02_personal_management.sql`
   - `03_datos_ejemplo.sql`
3. Usar el **Session pooler** (`host ...pooler.supabase.com`, usuario `postgres.[ref]`, puerto `5432`, SSL) y `PG_PREPARE=false`.

### Google OAuth 2.0

- Tipo de credencial: **ID de cliente de OAuth 2.0 (aplicación web)**.
- URI de redirección autorizada: `https://srv-autenticacion-7g67.onrender.com/api/auth/google/callback`.
- Scopes: `openid email profile`.
- Flujo: `GET /api/auth/google` → Google → callback → redirección a `APP_REDIRECT_URL` con un **código de un solo uso** (5 min) → `POST /api/auth/oauth/token { codigo }` → JWT. El JWT nunca viaja en la URL.

### EmailJS

La plantilla debe recibir estas variables:

| Variable | Contenido |
| --- | --- |
| `to_email` | Correo del destinatario. |
| `to_name` | Nombre del destinatario. |
| `nombre` | Nombre de la cuenta. |
| `codigo` | Código de verificación de 6 dígitos. |
| `enlace` | Enlace de verificación (24 h). |

En EmailJS, la seguridad debe permitir el envío **desde el servidor** (modo híbrido/servidor con `EMAILJS_PRIVATE_KEY`).

---

## Endpoints

Todas las respuestas de error usan el formato uniforme:

```json
{ "error": "mensaje", "detalles": [] }
```

### Autenticación — `/api/auth`

| Método | Ruta | Auth | Cuerpo / Query | Éxito | Errores |
| --- | --- | --- | --- | --- | --- |
| POST | `/registro` | — | `{ correo, nombre, password }` | `201 { cuenta, correoEnviado }` | `400`, `409` |
| POST | `/verificar` | — | `{ correo, codigo }` | `200 { mensaje }` | `400` |
| GET | `/verificar?token=` | — | token del enlace | `200 { mensaje }` | `400` |
| POST | `/reenviar-verificacion` | — | `{ correo }` | `200 { mensaje }` | `400`, `404`, `502` |
| POST | `/login` | — | `{ correo, password }` | `200 { token, tipo, cuenta }` | `401`, `403` |
| GET | `/perfil` | Bearer | — | `200 { id, correo, nombre, verificada }` | `401` |
| GET | `/google` | — | — | `302` a Google | — |
| GET | `/google/callback` | — | `code`, `state` | `302` a `APP_REDIRECT_URL` | `302` con `error` |
| POST | `/oauth/token` | — | `{ codigo }` | `200 { token, tipo, cuenta }` | `401` |
| GET | `/oauth/resultado` | — | `codigo` / `error` | HTML con el código | — |

### Gestión de personal — `/api` (todas requieren Bearer)

| Método | Ruta | Cuerpo | Éxito | Errores |
| --- | --- | --- | --- | --- |
| GET | `/usuarios` | — | `200 [usuario]` | `401` |
| GET | `/usuarios/informe` | — | `200 { total, personas }` | `401` |
| GET | `/usuarios/:id` | — | `200 usuario + telefonos + perfiles` | `401`, `404` |
| POST | `/usuarios` | `{ nombre, fechaNacimiento, ciudad, estado? }` | `201 usuario` | `400`, `401` |
| PUT | `/usuarios/:id` | campos parciales | `200 usuario` | `400`, `401`, `404` |
| DELETE | `/usuarios/:id` | — | `200 { mensaje }` (borrado lógico) | `401`, `404` |
| GET | `/telefonos` | — | `200 [telefono]` | `401` |
| GET | `/telefonos/usuario/:usuarioId` | — | `200 [telefono]` | `401`, `404` |
| GET | `/telefonos/:id` | — | `200 telefono` | `401`, `404` |
| POST | `/telefonos` | `{ usuarioId, numero, tipo, activo? }` | `201 telefono` | `400`, `401` |
| PUT | `/telefonos/:id` | campos parciales | `200 telefono` | `400`, `401`, `404` |
| DELETE | `/telefonos/:id` | — | `200 { mensaje }` | `401`, `404` |
| GET | `/redes-sociales` | — | `200 [red]` | `401` |
| GET | `/redes-sociales/:id` | — | `200 red` | `401`, `404` |
| POST | `/redes-sociales` | `{ nombre }` | `201 red` | `400`, `401`, `409` |
| PUT | `/redes-sociales/:id` | `{ nombre }` | `200 red` | `400`, `401`, `404`, `409` |
| DELETE | `/redes-sociales/:id` | — | `200 { mensaje }` | `401`, `404`, `409` |
| GET | `/perfiles-sociales` | — | `200 [perfil]` | `401` |
| GET | `/perfiles-sociales/usuario/:usuarioId` | — | `200 [perfil]` | `401`, `404` |
| GET | `/perfiles-sociales/:redSocialId/:usuarioId` | — | `200 perfil` | `401`, `404` |
| POST | `/perfiles-sociales` | `{ redSocialId, usuarioId, urlPerfil }` | `201 perfil` | `400`, `401`, `409` |
| PUT | `/perfiles-sociales/:redSocialId/:usuarioId` | `{ urlPerfil }` | `200 perfil` | `400`, `401`, `404` |
| DELETE | `/perfiles-sociales/:redSocialId/:usuarioId` | — | `200 { mensaje }` | `401`, `404` |

Tipos de teléfono permitidos: `Celular`, `Fijo`, `Trabajo`, `Otro`. Número de 7 a 15 dígitos con `+` opcional.

### Reportes — `/api/reportes` (requiere Bearer)

| Método | Ruta | Éxito | Errores |
| --- | --- | --- | --- |
| GET | `/personas` | `200 application/pdf` con `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"` | `401`, `502`, `503` |

El PDF incluye encabezado (título, fecha/hora, correo, total), personas activas con nombre, fecha de nacimiento, edad, ciudad, teléfonos y perfiles; "Sin registros" cuando falta información; y paginación "Página X de Y". Si no hay personas, genera un PDF que lo indica.

### Salud

| Servicio | Ruta | Respuesta |
| --- | --- | --- |
| Todos | `GET /` | `{ servicio, estado }` |
| Autenticación / Gestión | `GET /health` | `{ servicio, baseDeDatos: "ok" }` |
| Reportes | `GET /health` | `{ servicio: "srv-reportes", estado: "ok" }` |

---

## Patrones de diseño

| Patrón | Servicio | Archivo | Problema que resuelve |
| --- | --- | --- | --- |
| **Strategy** | Autenticación | `src/patterns/strategies/*` | Distintas formas de iniciar sesión (correo, Google) tras una misma interfaz. |
| **Observer** | Autenticación | `src/patterns/EventBus.js`, `src/events/registrarListeners.js` | Desacoplar el registro del envío del correo (`cuentaRegistrada`). |
| **Adapter** | Autenticación | `src/patterns/adapters/googleProfileAdapter.js` | Normalizar el perfil de Google al formato de cuenta propio. |
| **Repository** | Gestión | `src/models/*.model.js` | Aislar el SQL parametrizado del dominio y los controladores. |
| **Chain of Responsibility** | Gestión | `src/validators/CadenaValidacion.js` | Validar campo por campo y responder `400` con el campo que falla. |
| **Singleton** | Todos | `src/utils/logger.js`, pool de conexiones | Una sola instancia de logger y de conexión a la base de datos. |
| **Facade** | Reportes | `src/patterns/facade/ReporteFacade.js` | Una operación coordina consulta, normalización y dibujo del PDF. |
| **Factory** | Reportes | `src/patterns/factory/ReporteFactory.js` | Crear el generador y sus secciones según el tipo de reporte. |
| **Decorator** | Reportes | `src/clients/DecoradorTimeout.js`, `src/clients/DecoradorReintentos.js` | Añadir timeout y reintentos a la llamada entre servicios sin tocar el cliente. |

---

## Reportes en PDF

- Paquete: **`pdfkit`** (`^0.21.0`), declarado en `dependencies` de `srv-reportes`.
- Instalación: `npm install` (dentro de la rama `srv-reportes`).
- El PDF se genera en memoria (buffer) y se envía en la respuesta; no se guardan archivos en el servidor.
- Se respetan tildes y eñes, la paginación y los saltos de sección para evitar texto cortado o superpuesto.

---

## Colección de Postman

En `postman/persona_manage.postman_collection.json` (rama `main`). Incluye variables:

- `authUrl`, `gestionUrl`, `reportesUrl`: URLs desplegadas.
- `token`: se llena automáticamente al ejecutar **Login**.
- `correo`, `password`: credenciales de la cuenta de prueba (se entregan por medio privado; no se versionan).
- IDs auxiliares (`usuarioId`, `telefonoId`, `redSocialId`, `usuarioIdPerfil`): se llenan con los scripts de prueba de las solicitudes de creación.

Casos incluidos: éxito (`200`/`201`) y error (`400`, `401`, `403`, `404`, `409`), además de la descarga del PDF.

---

## Evidencias

En `docs/evidencias/` se documentan las pruebas del sistema desplegado. En `docs/reporte_ejemplo.pdf` hay un reporte generado por el servicio en producción.

Las capturas de pantalla (Render, correo recibido, ingreso con Google, operaciones y errores) se agregan en `docs/evidencias/` antes de la entrega; la lista de verificación está en `docs/evidencias/README.md`.

---

## Cuenta de prueba

La cuenta verificada para la revisión se entrega por **medio privado**; no se incluye en el repositorio.

---

## Historial de commits

El repositorio usa commits progresivos y descriptivos por bloque (`feat`, `fix`, `docs`). Cada rama de servicio contiene solo su microservicio; `main` contiene el plan, los scripts SQL, la documentación, la colección de Postman y las evidencias.
