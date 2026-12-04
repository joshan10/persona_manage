# srv-reportes

Microservicio de **reportes en PDF** del proyecto `persona_manage`. Consulta al microservicio de gestión por HTTPS reenviando el JWT del usuario y genera el reporte con **`pdfkit`**. No tiene base de datos propia ni guarda archivos en el servidor.

- **Puerto local:** 3002
- **Producción:** https://srv-reportes-cpzz.onrender.com
- **Documentación general:** rama `main` (`README.md`)

## Endpoints

| Método | Ruta | Auth | Respuesta |
| --- | --- | --- | --- |
| GET | `/` | — | `{ servicio, estado }` |
| GET | `/health` | — | `{ servicio: "srv-reportes", estado: "ok" }` |
| GET | `/api/reportes/personas` | Bearer | `200 application/pdf` |

El PDF incluye encabezado (título, fecha y hora, correo de quien lo pidió y total), personas activas con nombre, fecha de nacimiento, edad, ciudad, teléfonos (número, tipo, activo) y perfiles (red y URL). Quien no tenga teléfonos o perfiles muestra **"Sin registros"**; el pie indica **"Página X de Y"**. Si no hay personas, se genera un PDF que lo indica.

Encabezados de descarga:

```
Content-Type: application/pdf
Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"
Content-Length: <bytes>
```

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development` / `production`. |
| `PORT` | Puerto (3002). |
| `LOG_LEVEL` | Nivel de logs. |
| `JWT_SECRET` | Mismo secreto HS256 que autenticación y gestión. |
| `CORS_ORIGIN` | Origen permitido por CORS. |
| `GESTION_BASE_URL` | URL de `srv-gestion` (obligatoria en producción). |
| `GESTION_TIMEOUT_MS` | Timeout de la llamada entre servicios (por defecto `45000`). |
| `GESTION_RETRIES` | Reintentos ante fallos transitorios (por defecto `2`). |

## Ejecución local

```bash
npm install
cp .env.example .env   # completar GESTION_BASE_URL y JWT_SECRET
npm start              # http://localhost:3002
```

## Patrones de diseño

- **Facade** (`src/patterns/facade/ReporteFacade.js`): `generar()` coordina la consulta a gestión, la normalización del informe y la generación del PDF en una sola operación.
- **Factory** (`src/patterns/factory/ReporteFactory.js`): crea el generador y sus secciones (`EncabezadoSeccion`, `PersonasSeccion`, `VacioSeccion`) según el tipo de reporte.
- **Decorator** (`src/clients/DecoradorTimeout.js`, `src/clients/DecoradorReintentos.js`): añade timeout y reintentos al cliente HTTP sin modificarlo; `ClienteGestionHttp` es el componente base.

## Paquete PDF

Se usa **`pdfkit`** (`^0.21.0`), declarado en `dependencies`:

```bash
npm install
```

El PDF se construye en memoria y se envía en la respuesta; no se escribe en disco.

## Manejo de errores

- Sin token válido → `401` con `{ "error": "...", "detalles": [] }`.
- Gestión responde `4xx` → `502` (no se reintenta).
- Gestión responde `5xx`, hay timeout o error de red → `503` tras los reintentos configurados.
- Respuesta de gestión con formato inválido → `502`.
- En todos los casos de error la respuesta es **JSON**, nunca un PDF incompleto.
