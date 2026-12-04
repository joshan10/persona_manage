# srv-gestion

Microservicio de **gestión de personal** del proyecto `persona_manage`: CRUD de personas, teléfonos, redes sociales y perfiles sociales, con borrado lógico y un endpoint agregado que consume el servicio de reportes. Todas las rutas de recursos exigen un **JWT** válido (HS256, mismo `JWT_SECRET` de autenticación).

- **Puerto local:** 3000
- **Producción:** https://srv-gestion-bchk.onrender.com
- **Documentación general:** rama `main` (`README.md`)

## Endpoints

Todas las rutas `/api/**` requieren `Authorization: Bearer <token>`; sin token responden `401`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/` | Servicio activo. |
| GET | `/health` | Comprueba la base de datos (`{ baseDeDatos: "ok" }`). |
| GET | `/api/usuarios` | Lista personas activas. |
| GET | `/api/usuarios/informe` | Personas activas + teléfonos + perfiles en una sola respuesta. |
| GET | `/api/usuarios/:id` | Persona con sus teléfonos y perfiles. |
| POST | `/api/usuarios` | Crea una persona (`201`). |
| PUT | `/api/usuarios/:id` | Actualiza campos parciales. |
| DELETE | `/api/usuarios/:id` | Borrado lógico (`estado = 0`). |
| GET | `/api/telefonos` | Lista teléfonos. |
| GET | `/api/telefonos/usuario/:usuarioId` | Teléfonos de una persona. |
| GET | `/api/telefonos/:id` | Detalle de un teléfono. |
| POST | `/api/telefonos` | Crea un teléfono (`201`). |
| PUT | `/api/telefonos/:id` | Actualiza campos parciales. |
| DELETE | `/api/telefonos/:id` | Elimina el teléfono. |
| GET | `/api/redes-sociales` | Lista el catálogo de redes. |
| GET | `/api/redes-sociales/:id` | Detalle de una red. |
| POST | `/api/redes-sociales` | Crea una red (`201`). |
| PUT | `/api/redes-sociales/:id` | Renombra una red. |
| DELETE | `/api/redes-sociales/:id` | Elimina una red sin perfiles asociados. |
| GET | `/api/perfiles-sociales` | Lista perfiles sociales. |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Perfiles de una persona. |
| GET | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Detalle de un perfil. |
| POST | `/api/perfiles-sociales` | Crea un perfil (`201`). |
| PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza la URL del perfil. |
| DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Elimina el perfil. |

### Cuerpos principales

- **Persona:** `{ nombre, fechaNacimiento, ciudad, estado? }`. La **edad se calcula en el servidor** desde `fechaNacimiento` (fecha real y no futura) y nunca se recibe del cliente.
- **Teléfono:** `{ usuarioId, numero, tipo, activo? }`. Tipos: `Celular`, `Fijo`, `Trabajo`, `Otro`; número de 7 a 15 dígitos con `+` opcional.
- **Red social:** `{ nombre }`.
- **Perfil social:** `{ redSocialId, usuarioId, urlPerfil }` (PK compuesta).

### Endpoint agregado para reportes

`GET /api/usuarios/informe` devuelve:

```json
{
  "total": 4,
  "personas": [
    {
      "id": 1,
      "nombre": "Ana Maria Torres",
      "fechaNacimiento": "1995-03-14",
      "edad": 31,
      "ciudad": "Bogota",
      "estado": 1,
      "telefonos": [
        { "id": 1, "usuarioId": 1, "numero": "+573001112233", "tipo": "Celular", "activo": true }
      ],
      "perfiles": [
        { "redSocialId": 1, "usuarioId": 1, "redSocial": "Facebook", "urlPerfil": "https://facebook.com/ana.torres" }
      ]
    }
  ]
}
```

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development` / `production`. |
| `PORT` | Puerto (3000). |
| `LOG_LEVEL` | Nivel de logs. |
| `JWT_SECRET` | Mismo secreto HS256 que autenticación y reportes. |
| `CORS_ORIGIN` | Origen permitido por CORS. |
| `DATABASE_URL` | Cadena del pooler de Supabase (SSL). |
| `PG_SCHEMA` | `personal_management`. |
| `PG_PREPARE` | `false` (recomendado para session/transaction pooler). |

## Ejecución local

```bash
npm install
cp .env.example .env   # completar DATABASE_URL y JWT_SECRET
npm start              # http://localhost:3000
```

## Patrones y calidad

- **Repository** (`src/models/*.model.js`): SQL parametrizado por entidad, aislado del dominio y de los controladores.
- **Chain of Responsibility** (`src/validators/CadenaValidacion.js` + `campos.validators.js`): valida campo por campo antes de cada operación y responde `400` indicando el campo que falla.
- **Singleton**: logger y pool de conexiones.
- **Encapsulamiento**: clases de dominio (`Usuario`, `Telefono`, `RedSocial`, `PerfilSocial`) con campos privados `#` y setters que validan; los controladores no contienen SQL.

## Manejo de errores

- Formato uniforme: `{ "error": "mensaje", "detalles": [] }`.
- `23505` (duplicado) → `409`; `23503` (clave foránea) → `400` en insert/update y `409` en borrado.
- `404` si el recurso no existe; `401` sin token válido; `400` con `detalles` del campo inválido.
