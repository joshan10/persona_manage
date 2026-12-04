# Plan de implementación — Backend con microservicios

> **Proyecto:** backend con microservicios, autenticación OAuth 2.0 y reportes en PDF (SENA).
> **Base:** `enunciado_y_rubrica.md`.
> **Fecha límite:** viernes 4 de diciembre de 2026, 11:59 p.m. (hora Colombia).

---

## Estado de avance

| Bloque | Estado | Fecha |
| --- | --- | --- |
| 1. Cimientos: repo, SQL, esqueletos y despliegue mínimo | ✅ Completado | 1 dic 2026 |
| 2. Autenticación | ✅ Completado | 4 dic 2026 |
| 3. Gestión de personal | ✅ Completado | 4 dic 2026 |
| 4. Reportes PDF | ✅ Completado | 4 dic 2026 |
| 5. Integración y entrega | ⏳ En progreso | 4 dic 2026 |

### Bloque 1 — Completado

- **Repositorio:** `git@github.com:joshan10/persona_manage.git` con las ramas `main`, `srv-autenticacion`, `srv-gestion` y `srv-reportes` (cada rama de servicio contiene solo su microservicio).
- **Base de datos:** proyecto Supabase con los esquemas `authentication` y `personal_management`; scripts SQL ejecutados (9 tablas) y datos ficticios cargados. Nada creado en `public`.
- **Servicios desplegados en Render:**
  - Gestión de personal: https://srv-gestion-bchk.onrender.com
  - Autenticación: https://srv-autenticacion-7g67.onrender.com
  - Reportes: https://srv-reportes-cpzz.onrender.com
- **Verificaciones:** `GET /` responde activo en los tres servicios y `GET /health` devuelve `baseDeDatos: ok` en autenticación y gestión.
- **Endurecimiento:** los servicios exigen `JWT_SECRET`, `DATABASE_URL` (autenticación y gestión) y `GESTION_BASE_URL` (reportes) en producción; fallan al arrancar si faltan.

### Bloque 2 — Completado

- **Registro y verificación:** `POST /api/auth/registro` (201/409) con código de 6 dígitos (15 min, 5 intentos) y enlace (24 h), ambos de un solo uso y guardados como hash; reenvío que anula la verificación anterior; envío del correo con EmailJS desde el backend mediante el evento `cuentaRegistrada` (patrón Observer).
- **Login y JWT:** contraseña con `crypto.scrypt`; `POST /api/auth/login` responde 200, 401 con mensaje uniforme y 403 si la cuenta no está verificada; JWT HS256 con `sub`/`correo`; `GET /api/auth/perfil` protegido.
- **OAuth 2.0 con Google:** flujo Authorization Code con `fetch`, `state` guardado en la base de datos, scopes `openid email profile`, vinculación por correo y código de un solo uso (5 min) canjeado por JWT en `POST /api/auth/oauth/token` (el JWT nunca viaja en la URL).
- **Patrones:** Strategy (`CorreoStrategy`/`GoogleStrategy`), Observer (`EventBus`) y Adapter (`googleProfileAdapter`); además Repository (modelos) y Singleton (logger y pool de conexiones).
- **Corrección de conexión:** `postgres` v4 es ESM y `require('postgres')` devolvía `{ default }`, por lo que toda consulta fallaba (incluido el `/health`); se usa `require('postgres').default`.
- **Verificado en producción:** login 200 y perfil 200; 401/403/409/400 según el caso; `GET /api/auth/google` redirige (302) a Google; reenvío de verificación 200 con EmailJS.

### Bloque 3 — Completado

- **Personas (C1):** CRUD en `/api/usuarios` con borrado lógico (`estado = 0`), listados solo de activos y edad calculada en el servidor desde `fecha_nacimiento` (fecha real y no futura, nunca recibida del cliente); `GET /api/usuarios/:id` devuelve la persona con sus teléfonos y perfiles.
- **Teléfonos (C2):** CRUD en `/api/telefonos` más `GET /api/telefonos/usuario/:usuarioId`; tipos restringidos a Celular, Fijo, Trabajo y Otro; número de 7 a 15 dígitos con `+` opcional.
- **Redes y perfiles (C3):** CRUD en `/api/redes-sociales` y `/api/perfiles-sociales`; `409` al repetir una red para la misma persona y al borrar una red con perfiles asociados; traducción de `23505` → 409 y `23503` → 400/409.
- **Patrones:** Repository (un modelo por entidad, SQL parametrizado) y Chain of Responsibility (cadena de validadores por campo que responde `400` con el campo que falla); dominio con campos privados `#` y setters que validan.
- **Protección y reportes (C4):** todas las rutas de recursos exigen JWT (`401`); endpoint agregado `GET /api/usuarios/informe` con personas activas + teléfonos + perfiles en una sola respuesta.
- **Verificado en producción:** 39 pruebas de integración (CRUD, 400/401/404/409, informe, borrado lógico) sin fallos.

### Bloque 4 — Completado

- **Datos (D1):** cliente HTTPS propio (`src/clients/ClienteGestionHttp.js`) contra `GESTION_BASE_URL` que reenvía el `Authorization` del usuario; el servicio **no tiene base de datos propia**. **Decorator** (`DecoradorTimeout`, `DecoradorReintentos`) con timeout y reintentos configurables (`GESTION_TIMEOUT_MS=45000`, `GESTION_RETRIES=2`); si gestión falla responde `502`/`503` en JSON, nunca un PDF incompleto.
- **PDF (D2):** `GET /api/reportes/personas` protegido con JWT. Encabezado con título, fecha y hora de generación, correo de quien lo pidió y total de personas; por cada persona activa: nombre, fecha de nacimiento, edad, ciudad, teléfonos (número, tipo, activo) y perfiles (red y URL); "Sin registros" cuando falta información; paginación "Página X de Y"; tildes y eñes correctas; sin texto cortado ni superpuesto. **Facade** (`ReporteFacade`) coordina consulta, normalización y dibujo; **Factory** (`ReporteFactory`) arma las secciones del reporte.
- **Descarga y errores (D3):** `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"` y `Content-Length`; sin token válido → `401`; sin personas → PDF con "No hay personas activas registradas"; el PDF se genera en memoria y se envía, sin guardar archivos.
- **Paquete (D4):** `pdfkit` (^0.21.0) declarado en `dependencies` e instalado con `npm install`; documentado en el `README`.
- **Verificado en producción:** login → `200` con PDF de 2916 bytes (`%PDF-1.3`) y encabezados correctos; `401` sin token y con token inválido; 4 personas activas y Sofía (inactiva) excluida; "Página 1 de 1"; etiquetas con tildes. Pruebas locales adicionales: gestión `500` → `503` tras 2 reintentos, `401` → `502` sin reintentar, timeout → `503` y respuesta inválida → `502`.

### Bloque 5 — En progreso

- **Hecho:** `README.md` general en `main` (arquitectura, URLs, instalación, variables, Google/EmailJS, endpoints, patrones y `pdfkit`); README por servicio en cada rama; colección de Postman con 52 solicitudes (éxito y error) en `postman/`; `docs/reporte_ejemplo.pdf` generado por el servicio desplegado; `docs/evidencias/smoke_test.txt` con la prueba de humo; `docs/CHECKLIST_RUBRICA.md` con la revisión A1–G2 (93/100, B4 fuera de alcance).
- **Pendiente (manual):** capturas de Render (rama y URL), correo de verificación real recibido, flujo completo con Google, operaciones y errores en Postman, y descarga del reporte. La lista está en `docs/evidencias/README.md` y `docs/CHECKLIST_RUBRICA.md`.
- **Entrega:** la cuenta de prueba se comparte por medio privado, nunca en el repositorio.

---

## Resumen ejecutivo

- **3 microservicios:** autenticación (`srv-autenticacion`, puerto 3001), gestión de personal (`srv-gestion`, puerto 3000) y reportes (`srv-reportes`, puerto 3002). Cada uno en su propia rama, con su `package.json`, sus variables de entorno y su despliegue independiente.
- **Base de datos:** PostgreSQL en Supabase, con dos esquemas: `authentication` y `personal_management` (fuera de `public`). Supabase se usa **solo como base de datos**.
- **Autenticación propia:** registro con verificación por correo (EmailJS), login con contraseña hasheada y JWT, y OAuth 2.0 con Google.
- **Comunicación:** el JWT se emite en autenticación y lo verifican los otros dos servicios con el mismo `JWT_SECRET`. Reportes obtiene los datos de gestión **por HTTPS**, nunca por base de datos.
- **Patrones de diseño:** mínimo 3 distintos, implementados en el flujo real y justificados en el `README`.
- **Despliegue:** desde el primer día en Render (o Vercel), una aplicación independiente por rama.

### Rúbrica (100 puntos)

| Bloque | Puntos |
| --- | --- |
| A. Arquitectura y despliegue | 22 |
| B. Autenticación | 25 |
| C. Gestión de personal | 12 |
| D. Reportes en PDF | 12 |
| E. Patrones de diseño | 12 |
| F. Validaciones, encapsulamiento y errores | 12 |
| G. Integración y entrega | 5 |
| **Total** | **100** |

**Prioridad de trabajo:** B (25) > A (22) > C/D/E/F (12 cada uno) > G (5), con A como base transversal que se monta desde el inicio.

> **Alcance ajustado:** por decisión del proyecto, el ingreso con Facebook queda **fuera de alcance** y se implementa solo Google. El criterio **B4 (Facebook, 7 pts)** no se cubre; el máximo alcanzable en la rúbrica pasa a **93/100**.

---

## Decisiones técnicas recomendadas

| Tema | Decisión | Justificación |
| --- | --- | --- |
| Módulos | CommonJS en los 3 servicios | Consistente con el material de las clases 10 y 11; no se mezclan sistemas de módulos. |
| Hash de contraseña | `crypto.scrypt` (nativo de Node) | Seguro y sin dependencias nativas que fallen al compilar en Render/Vercel. Cumple el mínimo de SHA-256 con sal y la recomendación. |
| Paquete PDF | `pdfkit` | Control total de paginación y UTF-8 (tildes/ñ), sin configuración extra como la que exige `puppeteer`. |
| OAuth 2.0 | `fetch` propio (sin Passport) | Control explícito del `state`, la vinculación de cuentas y el código de un solo uso. |
| Driver de base de datos | Paquete `postgres` (clase 7) | Lo sugiere el enunciado; conexión SSL al pooler de Supabase. |
| Plataforma de despliegue | Render (3 Web Services) | Build `npm install` y start `npm start` directos, selección de rama por servicio. Vercel queda como alternativa documentada. |
| JWT | `jsonwebtoken`, HS256 | Estándar; el mismo `JWT_SECRET` compartido por los tres servicios. |
| Validación | Capa propia (cadena de validaciones) | No depende de librerías externas y sirve como patrón *Chain of Responsibility*. |
| Formato de error | `{ "error": "mensaje", "detalles": [] }` | Uniforme en los tres servicios (requisito de integración con React Native). |

---

## BLOQUE 1 — Cimientos: repo, SQL, esqueletos y despliegue mínimo

> **Prioridad máxima.** Regla del enunciado: *despliegue desde el primer día*.
> **Criterios cubiertos:** A1, A3, A4 (mínimo), A5 (base), F3 (base).

### Tareas

1. **Repositorio y ramas.**
   - `git init` en la raíz.
   - Crear `main`, `srv-autenticacion`, `srv-gestion`, `srv-reportes`. Las ramas de servicio no se fusionan entre sí ni en `main`.
   - `.gitignore` raíz que excluya `.env` y `node_modules`.
2. **Estructura por rama de servicio** (idéntica en las tres).
   - `package.json` en la raíz con `npm start`.
   - `.env.example` sin valores secretos.
   - `src/` organizado por capas: `routes/ → middleware/ → controllers/ → services/ → models/`.
3. **Supabase.**
   - Crear el proyecto.
   - Crear los esquemas `authentication` y `personal_management` (fuera de `public`).
   - Configurar la conexión por pooler: host y usuario `postgres.[ref]`, SSL.
     - Render: modo *session*, puerto 5432.
     - Vercel: modo *transaction*, puerto 6543, con `{ prepare: false }`.
4. **Scripts SQL** (en `main/parametrization/`): creación de tablas de ambos esquemas + datos ficticios.
   - Adaptación MySQL → PostgreSQL: `GENERATED BY DEFAULT AS IDENTITY`, `INSERT ... RETURNING id`, nombres en minúsculas sin comillas dobles.
   - Esquema `authentication`: `cuenta`, `identidad_oauth`, `verificacion` (código/enlace hasheado, expiración, intentos, usado), `oauth_state`, `oauth_codigo`.
   - Esquema `personal_management`: `usuario`, `telefono`, `red_social` (catálogo), `perfil_social` (PK compuesta `red_social_id + usuario_id` → garantiza el 409 de perfil duplicado).
5. **Esqueletos de los tres servicios con Express.**
   - `GET /` con un mensaje que confirme que el servicio está activo.
   - Manejador de errores centralizado que traduce a códigos HTTP.
   - Formato de error uniforme `{ "error": "mensaje", "detalles": [] }`.
   - Middleware `verificarToken` que valida el JWT HS256 por sí mismo y responde `401`.
   - Logger compartido (Singleton) y módulo de configuración de variables de entorno por servicio.
6. **Despliegue mínimo de los tres servicios** en Render (o Vercel): un Web Service por rama, build `npm install`, start `npm start`, puerto desde `PORT`. Verificar que los tres responden en su URL HTTPS.
7. **Commits progresivos** desde este bloque, con mensajes descriptivos (no un único commit final).

### Entregable del bloque

Tres ramas desplegadas con esqueletos funcionales, base de datos en Supabase con ambos esquemas y scripts SQL versionados.

---

## BLOQUE 2 — Microservicio de autenticación completo

> **El bloque más pesado del backend.** Con Facebook fuera de alcance, se cubren B1, B2 y B3 (18 de los 25 puntos del bloque B).
> **Criterios cubiertos:** B1, B2, B3 + patrones E (Strategy, Observer, Adapter).

### 2.1 Registro y verificación por correo (B1)

- `POST /api/auth/registro` → `201` y envío de la verificación; `409` si el correo ya existe. La cuenta queda *pendiente de verificación*.
- Generación de **código** (vence a los 15 min, máximo 5 intentos, un solo uso, guardado como hash) y de **enlace** (vence a las 24 h, un solo uso).
- `POST /api/auth/reenviar-verificacion` → `200`; el reenvío anula la verificación anterior.
- Envío con `@emailjs/nodejs` desde el backend (ID de servicio, ID de plantilla y claves en variables de entorno). Si el envío falla: se informa el error y se permite reenviar, sin detener el servicio.
- **Patrón Observer:** evento `cuentaRegistrada` → listener que dispara el correo (desacopla el registro de EmailJS).
- `POST /api/auth/verificar` (código) y `GET /api/auth/verificar?token=` (enlace) → `200` / `400`.

### 2.2 Inicio de sesión con correo y JWT (B2)

- Contraseña hasheada con sal (`crypto.scrypt`), nunca en texto plano.
- `POST /api/auth/login`:
  - `200` con el token.
  - `401` con el **mismo mensaje** para correo inexistente o contraseña errada.
  - `403` si la contraseña es correcta pero la cuenta no está verificada.
- JWT HS256 con `{ identificador de la cuenta, correo, vencimiento }`; duración configurable por variable de entorno.
- `GET /api/auth/perfil` → `200` con los datos de la cuenta, sin información sensible.

### 2.3 OAuth 2.0 con Google (B3)

- Flujo *Authorization Code* implementado en el backend con `fetch`; secretos solo en variables de entorno.
- `state` aleatorio guardado **en la base de datos** (no en memoria) y verificado en el callback.
- Scopes mínimos: `openid email profile`.
- Cancelación o falta de correo → error claro.
- **Una sola cuenta por correo:** si el correo existe, se vincula la identidad; si esa cuenta no estaba verificada, se anula su contraseña.
- El callback redirige a `APP_REDIRECT_URL` con un **código de un solo uso** (vence en máximo 5 min). `POST /api/auth/oauth/token { codigo }` → `200` JWT / `401`. **El JWT nunca viaja en la URL.**
- `GET /api/auth/oauth/resultado` (configurado como `APP_REDIRECT_URL` en la entrega) muestra el código recibido para probar desde el navegador.

### 2.4 Patrones del bloque

- **Strategy:** `CorreoStrategy` y `GoogleStrategy` con una misma interfaz `iniciarSesion()`.
- **Adapter:** normaliza el perfil de Google a un formato común de cuenta.
- **Observer:** `cuentaRegistrada` → envío del correo de verificación.

### 2.5 Pruebas y despliegue

- Pruebas locales (túnel HTTPS si Google no acepta `localhost`).
- Configurar credenciales reales de Google y EmailJS.
- Verificar el flujo completo en las URL públicas desplegadas.

### Entregable del bloque

Servicio de autenticación completo y desplegado: registro, verificación, login, perfil e ingreso con Google, con JWT compartible con los otros servicios.

---

## BLOQUE 3 — Microservicio de gestión de personal

> **Criterios cubiertos:** C1, C2, C3, C4 + patrones E (Repository, Chain of Responsibility) + F (validación y encapsulamiento).

### 3.1 Personas (C1)

- CRUD completo: `GET /api/usuarios`, `GET /api/usuarios/:id`, `POST`, `PUT`, `DELETE`.
- **Borrado lógico** (`estado = 0`); los listados muestran solo las activas.
- **Edad calculada en el servidor** desde `fecha_nacimiento` (fecha real y no futura), nunca tomada del cliente.
- `GET /api/usuarios/:id` devuelve la persona con sus teléfonos y perfiles.

### 3.2 Teléfonos (C2)

- CRUD completo + `GET /api/telefonos/usuario/:usuarioId`.
- Tipos restringidos a: Celular, Fijo, Trabajo, Otro.
- Número entre 7 y 15 dígitos (admite `+` inicial).

### 3.3 Redes sociales y perfiles sociales (C3)

- CRUD de redes sociales y de perfiles sociales con relaciones correctas.
- **409** si una persona ya tiene un perfil en la misma red social.
- **409** al intentar borrar una red social que tenga perfiles asociados.
- Uso de códigos PostgreSQL: `23505` → 409; `23503` → 400 en insert/update y 409 en borrado.

### 3.4 Patrones y calidad

- **Repository:** SQL aislado por entidad, siempre con parámetros, sin concatenar valores.
- **Chain of Responsibility:** cadena propia de validaciones antes de cada operación → `400` indicando el campo que falla.
- **Encapsulamiento:** clases de dominio con campos privados `#` y getters/setters que validan; controladores sin SQL; modelos sin `req`/`res`; respuestas sin datos sensibles.

### 3.5 Protección y endpoint para reportes

- **C4:** todas las rutas de recursos exigen `Authorization: Bearer <token>` y verifican el JWT por sí mismas → `401`.
- Endpoint agregado `GET /api/usuarios/informe` (o equivalente) que entregue personas activas + teléfonos + perfiles en una sola respuesta, para que reportes no dependa de múltiples llamadas.

### Entregable del bloque

Servicio de gestión completo y desplegado, protegido con JWT y con el endpoint agregado listo para reportes.

---

## BLOQUE 4 — Microservicio de reportes PDF

> **Criterios cubiertos:** D1, D2, D3, D4 + patrones E (Facade, Factory, Decorator).

### 4.1 Obtención de los datos (D1)

- Cliente propio contra `GESTION_BASE_URL` (variable de entorno), reenviando el `Authorization` del usuario.
- **Sin base de datos propia.**
- **Patrón Decorator:** envoltorio con timeout y reintentos sobre la llamada entre servicios (Render gratuito tarda ~1 min en despertar).
- Si gestión no responde → `502` o `503` con respuesta en JSON, nunca un PDF incompleto.

### 4.2 Contenido del PDF (D2)

- `GET /api/reportes/personas`, protegido con token.
- Encabezado: título, fecha y hora de generación, correo de la cuenta que lo pidió y total de personas.
- **Todas las personas activas:** nombre completo, fecha de nacimiento, edad y ciudad.
- **Teléfonos:** número, tipo y si está activo.
- **Perfiles sociales:** nombre de la red y dirección del perfil.
- Quien no tenga teléfonos o perfiles → texto **"Sin registros"**.
- Paginación clara **"Página X de Y"**, tildes y eñes correctas, sin texto cortado ni superpuesto.
- **Patrón Facade:** `generarReporte()` que consulta, organiza y dibuja el PDF.
- **Patrón Factory:** creación del generador/secciones de reporte según el tipo.

### 4.3 Descarga y errores (D3)

- Encabezados `Content-Type: application/pdf` y `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`.
- Sin token válido → `401`.
- Si no hay personas → un PDF que lo indique.
- El PDF se genera y se envía directamente, sin guardar archivos en el servidor.

### 4.4 Paquete de npm (D4)

- PDF generado con `pdfkit`, instalado con `npm install` y declarado en `dependencies` del `package.json` de la rama.
- Documentado en el `README` con el comando de instalación. Prohibido construir el PDF a mano o copiar código de una librería.

### Entregable del bloque

Servicio de reportes completo y desplegado que entrega un PDF paginado, legible y con manejo controlado de errores.

---

## BLOQUE 5 — Integración, entrega y pulido

> **Criterios cubiertos:** G1, G2 + verificación final de E1–E3 y F1–F3.

### 5.1 README general en `main`

- Descripción y diagrama de la arquitectura.
- Tabla: rama → plataforma → dirección pública de cada servicio.
- Instalación local y pasos de despliegue.
- Variables de entorno (con `.env.example` en cada rama).
- Configuración de Google (URI de retorno) y de EmailJS (plantilla y variables).
- **Tabla de endpoints** (contrato para React Native).
- **Tabla de patrones:** patrón, servicio, archivo, problema que resuelve y justificación.
- Paquete usado para el PDF y su comando de instalación.

### 5.2 Entregables del repositorio

- Scripts SQL de PostgreSQL en `main/parametrization/`, con datos ficticios.
- **Colección de Postman** exportada, apuntando a las direcciones desplegadas, con variables (base URLs + token) y casos de éxito **y de error** (400/401/403/404/409/502).
- **Evidencias en `main/docs/evidencias/`:** despliegue de cada servicio con su rama, registro y correo de verificación recibido, ingreso con Google, una operación de cada recurso, errores controlados y reporte descargado. Sin secretos visibles.
- **`docs/reporte_ejemplo.pdf`** generado por el sistema desplegado.
- `.env.example` sin valores secretos y `.gitignore` que excluya `.env` y `node_modules` en cada rama.
- Historial de commits progresivo y con mensajes descriptivos.

### 5.3 Revisión final con la rúbrica

- Checklist de los criterios (A1–G2), con B4 fuera de alcance.
- Formato de error uniforme en los tres servicios.
- CORS, direcciones y `APP_REDIRECT_URL` configurables por variables de entorno.
- Decisión sobre `APP_REDIRECT_URL` para la revisión: `/api/auth/oauth/resultado` en la entrega y enlace profundo de la app (`miapp://auth`) durante la revisión en clase.
- Cuenta de prueba verificada para entregar por medio privado (nunca en el repositorio).

---

## Cronograma sugerido

| Día | Trabajo |
| --- | --- |
| **Hoy, 30 nov** | Bloque 1 completo (esqueletos + SQL desplegados) y avanzar Bloque 2 (registro/verificación/login). |
| **1 dic** | Cerrar Bloque 2 (Google + EmailJS en producción). |
| **2 dic** | Bloque 3 completo. |
| **3 dic** | Bloque 4 y comenzar Bloque 5. |
| **4 dic (≤ 11:59 p.m.)** | Bloque 5 cerrado: README, Postman, evidencias y revisión de rúbrica. |

---

## Nota sobre la división de trabajo

Al iniciar cada bloque se detallará la división exacta de tareas:

- **Lo que hace el agente:** código, scripts SQL, configuración del proyecto, documentación y verificación.
- **Lo que hace el aprendiz:** creación y configuración de cuentas externas (Supabase, Google Cloud, EmailJS), credenciales y verificaciones manuales que dependen de sus propias cuentas.

Ninguna cuenta ni credencial se solicitará hasta el momento de ejecutar el bloque correspondiente.
