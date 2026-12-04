# srv-autenticacion

Microservicio de **autenticación** del proyecto `persona_manage`: registro con verificación por correo, login con contraseña hasheada y **JWT**, e ingreso con **Google (OAuth 2.0)**. Emite el JWT HS256 que verifican los servicios de gestión y reportes con el mismo `JWT_SECRET`.

- **Puerto local:** 3001
- **Producción:** https://srv-autenticacion-7g67.onrender.com
- **Documentación general:** rama `main` (`README.md`)

## Endpoints

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| GET | `/` | — | Servicio activo. |
| GET | `/health` | — | Comprueba la base de datos. |
| POST | `/api/auth/registro` | — | Crea la cuenta (`201`) y envía la verificación. |
| POST | `/api/auth/verificar` | — | Verifica con `{ correo, codigo }`. |
| GET | `/api/auth/verificar?token=` | — | Verifica con el enlace. |
| POST | `/api/auth/reenviar-verificacion` | — | Reenvía y anula la verificación anterior. |
| POST | `/api/auth/login` | — | `{ correo, password }` → `200 { token, tipo, cuenta }`. |
| GET | `/api/auth/perfil` | Bearer | Datos de la cuenta autenticada. |
| GET | `/api/auth/google` | — | Redirige (`302`) a Google. |
| GET | `/api/auth/google/callback` | — | Callback de Google; redirige con un código de un solo uso. |
| POST | `/api/auth/oauth/token` | — | `{ codigo }` → `200 { token, tipo, cuenta }`. |
| GET | `/api/auth/oauth/resultado` | — | Página de resultado usada como `APP_REDIRECT_URL` en la entrega. |

### Registro

```http
POST /api/auth/registro
Content-Type: application/json

{ "correo": "usuario@sena.edu.co", "nombre": "Usuario", "password": "Ejemplo1234" }
```

- `201` → `{ cuenta, correoEnviado, aviso? }`; `409` si el correo ya existe; `400` si los datos no son válidos.
- Se generan un **código de 6 dígitos** (15 min, máximo 5 intentos) y un **enlace** (24 h), ambos de un solo uso y guardados como hash.
- El reenvío anula la verificación anterior.

### Login y JWT

```http
POST /api/auth/login
Content-Type: application/json

{ "correo": "usuario@sena.edu.co", "password": "Ejemplo1234" }
```

- `200` → `{ token, tipo: "Bearer", cuenta }`.
- `401` con el **mismo mensaje** para correo inexistente o contraseña incorrecta.
- `403` si la contraseña es correcta pero la cuenta no está verificada.
- Contraseña con `crypto.scrypt` (sal + hash), nunca en texto plano.
- JWT HS256 con `sub` (id de la cuenta), `correo` y vencimiento (`JWT_EXPIRES_IN`).

### OAuth 2.0 con Google

1. `GET /api/auth/google` genera un `state` aleatorio **guardado en la base de datos** y redirige a Google con scopes `openid email profile`.
2. Google vuelve a `GET /api/auth/google/callback`; se valida el `state` y se obtiene el perfil.
3. Si el correo ya existe, se vincula la identidad; si la cuenta no estaba verificada, se anula su contraseña.
4. El callback redirige a `APP_REDIRECT_URL` con un **código de un solo uso** (5 min). El JWT **nunca** viaja en la URL.
5. `POST /api/auth/oauth/token { codigo }` → `200 { token, tipo, cuenta }` / `401`.

En la entrega, `APP_REDIRECT_URL` apunta a `/api/auth/oauth/resultado`, que muestra el código para probar desde el navegador. Para la app móvil se configura el enlace profundo (`miapp://auth`).

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development` / `production`. |
| `PORT` | Puerto (3001). |
| `LOG_LEVEL` | Nivel de logs. |
| `JWT_SECRET` | Secreto HS256 compartido por los tres servicios. |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `1h`). |
| `CORS_ORIGIN` | Origen permitido por CORS. |
| `DATABASE_URL` | Cadena del pooler de Supabase (SSL). |
| `PG_SCHEMA` | `authentication`. |
| `PG_PREPARE` | `false`. |
| `PUBLIC_BASE_URL` | URL pública para armar el enlace de verificación. |
| `APP_REDIRECT_URL` | Destino tras el callback de Google. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Credenciales de Google OAuth. |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Envío del correo desde el backend. |

### Plantilla de EmailJS

Variables que recibe la plantilla: `to_email`, `to_name`, `nombre`, `codigo`, `enlace`. La cuenta de EmailJS debe permitir el envío **desde el servidor** (modo híbrido/servidor con `EMAILJS_PRIVATE_KEY`).

## Ejecución local

```bash
npm install
cp .env.example .env   # completar DATABASE_URL, JWT_SECRET, Google y EmailJS
npm start              # http://localhost:3001
```

Para probar Google en local, configura `GOOGLE_CALLBACK_URL` y un túnel HTTPS (Google no acepta `localhost` en todos los casos).

## Patrones de diseño

- **Strategy** (`src/patterns/strategies/*`): `CorreoStrategy` y `GoogleStrategy` tras una misma interfaz de inicio de sesión.
- **Observer** (`src/patterns/EventBus.js`, `src/events/registrarListeners.js`): el evento `cuentaRegistrada` dispara el correo de verificación sin acoplar el registro a EmailJS.
- **Adapter** (`src/patterns/adapters/googleProfileAdapter.js`): normaliza el perfil de Google al formato de cuenta propio.
- **Repository** (`src/models/*.model.js`): SQL parametrizado para cuentas, verificaciones, identidades OAuth, `state` y códigos.
- **Singleton**: logger y pool de conexiones.

## Manejo de errores

- Formato uniforme: `{ "error": "mensaje", "detalles": [] }`.
- `400` datos inválidos o código/enlace vencido; `401` credenciales incorrectas; `403` cuenta no verificada; `404` cuenta inexistente; `409` correo ya registrado; `502` si falla el envío del correo.
