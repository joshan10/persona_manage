# Evaluación: backend con microservicios, autenticación OAuth 2.0 y reportes en PDF

**SENA · Tecnólogo en Análisis y Desarrollo de Software · Node.js**

| Dato | Detalle |
| --- | --- |
| Fichas | 3406204 y 3406211 |
| Instructor | Mauricio Rivero |
| Modalidad | Individual |
| Publicación | 27 de noviembre de 2026 |
| Fecha límite | Viernes 4 de diciembre de 2026, 11:59 p. m. |
| Forma de entrega | Repositorio Git y despliegue |
| Escala | 1 a 100 puntos |
| Se aprueba con | 70 puntos o más |

## Contenido

1. [Contexto y objetivo](#1-contexto-y-objetivo)
2. [Alcance](#2-alcance)
3. [Arquitectura requerida](#3-arquitectura-requerida)
4. [Microservicio de autenticación](#4-microservicio-de-autenticación)
5. [Microservicio de gestión de personal](#5-microservicio-de-gestión-de-personal)
6. [Microservicio de reportes](#6-microservicio-de-reportes)
7. [Integración con React Native](#7-integración-con-react-native)
8. [Requisitos técnicos y de calidad](#8-requisitos-técnicos-y-de-calidad)
9. [Ramas y despliegue](#9-ramas-y-despliegue)
10. [Entregables](#10-entregables)
11. [Condiciones y revisión en clase](#11-condiciones-y-revisión-en-clase)
12. [Rúbrica de evaluación](#12-rúbrica-de-evaluación-1-a-100-puntos)
13. [Hoja de calificación](#13-hoja-de-calificación)

---

## 1. Contexto y objetivo

Una organización necesita administrar la información de su personal: las personas registradas, sus teléfonos y sus perfiles en redes sociales. La consultará desde una aplicación móvil en **React Native**. Antes de ver cualquier dato, cada usuario debe iniciar sesión con **Google**, con **Facebook** o con su **correo electrónico**. Además, debe poder obtener un **reporte en PDF** con todo el personal registrado.

**Objetivo:** desarrollar el backend de esta solución en Node.js, con arquitectura de microservicios, aplicando patrones de diseño, validación de datos, encapsulamiento y gestión de errores, y dejarlo **desplegado y funcionando en Vercel o Render**.

### Material de clase que le sirve de base

| Clase | Qué puede tomar de ella |
| --- | --- |
| 1, 2 y 4 | Módulos, npm y manejo de archivos. |
| 6 · Patrones de diseño | Los patrones exigidos en la sección 8. |
| 7 y 8 · Bases de datos | Conexión a Supabase con el paquete `postgres`, variables de entorno, consultas con parámetros, validaciones y manejo de errores. |
| 10 · API REST | Express por capas, modelos con campos privados y el modelo de gestión de personal. |
| 11 · Microservicios | Servicios independientes, JWT, hash de contraseñas con sal y middleware de autenticación. |

## 2. Alcance

| Sí hace parte de esta evaluación | No hace parte de esta evaluación |
| --- | --- |
| Tres microservicios: autenticación, gestión de personal y reportes.<br>Inicio de sesión con Google, con Facebook y con correo verificado mediante EmailJS.<br>CRUD completo de personas, teléfonos, redes sociales y perfiles sociales.<br>Reporte en PDF generado con un paquete de npm.<br>Una rama por microservicio, desplegada en Vercel o Render.<br>Endpoints listos para consumirse desde React Native. | La app en React Native: la evalúa otro instructor en clase (sección 11).<br>Inicio de sesión con X (Twitter).<br>Contenedores o API Gateway.<br>Supabase Auth: la autenticación la implementa usted.<br>Roles y permisos: toda cuenta con sesión válida accede a todo. |

## 3. Arquitectura requerida

```text
Cliente (App React Native o Postman)
        │  HTTPS + JWT
        ├──────────────► 1. Autenticación  (rama srv-autenticacion)  ── firma el JWT
        ├──────────────► 2. Gestión de personal (rama srv-gestion)    ── verifica el JWT
        └──────────────► 3. Reportes (rama srv-reportes)              ── verifica el JWT

Externos: Google · Facebook · EmailJS
Base de datos: Supabase (esquemas authentication y personal_management)
```

*Cada servicio se despliega por separado desde su rama. Los tres comparten `JWT_SECRET`: uno firma el token y los otros lo verifican.*

| Microservicio | Rama | Puerto local | Datos | Responsabilidad |
| --- | --- | --- | --- | --- |
| Autenticación | `srv-autenticacion` | 3001 | Esquema `authentication` | Registro, verificación de correo, inicio de sesión y emisión del JWT. |
| Gestión de personal | `srv-gestion` | 3000 | Esquema `personal_management` | Personas, teléfonos, redes sociales y perfiles sociales. |
| Reportes | `srv-reportes` | 3002 | Sin base propia | Generar el PDF con los datos que entrega gestión de personal. |

**Reglas de arquitectura:**

- Cada microservicio tiene su propio `package.json`, sus variables de entorno y su comando `npm start`, y vive en su propia rama (sección 9).
- Cada uno se despliega por separado, sin tocar los otros.
- Ningún microservicio consulta las tablas de otro. Reportes obtiene la información **por HTTPS**.
- Cada servicio se organiza por capas: rutas → middleware → controladores → services → modelos.
- Cada servicio protegido verifica el token por sí mismo y responde `401` si falta, es falso o expiró.

## 4. Microservicio de autenticación

### 4.1 Ingreso por correo, con verificación

- **Registro** con correo, contraseña y nombre. La cuenta queda *pendiente de verificación*.
- El servicio envía al correo un **enlace o un código** de verificación: aleatorio, de un solo uso, guardado como hash y con vencimiento (máximo 15 minutos para un código y 24 horas para un enlace). Un código admite máximo 5 intentos.
- Debe existir la opción de **reenviar** la verificación; el reenvío anula la anterior.
- Solo una cuenta verificada puede **iniciar sesión**.
- La contraseña nunca se guarda en texto plano. Mínimo: SHA-256 con sal, como en la clase 11. Recomendado: `bcrypt`, `Argon2` o `crypto.scrypt`.
- Si falla el envío del correo, el servicio informa el error sin detenerse y la persona puede pedir el reenvío.
- El servicio de envío es [**EmailJS**](https://www.emailjs.com/), usado desde el backend con el paquete de npm `@emailjs/nodejs`. La app nunca envía este correo, porque el código de verificación quedaría expuesto.
- El identificador del servicio, el de la plantilla y las claves pública y privada van en variables de entorno.
- El correo debe llegar a la **bandeja real de cualquier destinatario** (numeral 9.3).

### 4.2 Ingreso con Google y con Facebook (OAuth 2.0)

- Flujo *Authorization Code* manejado por el backend. Los secretos de cada proveedor solo existen en las variables de entorno del servicio.
- Se genera un parámetro `state` aleatorio y se comprueba en el *callback*.
- Se piden solo los datos necesarios: Google `openid email profile`; Facebook `email public_profile`.
- Si la persona cancela, o el proveedor no entrega un correo, se responde con un error claro.
- **Una sola cuenta por correo:** si el correo ya existe, la identidad del proveedor se vincula a esa cuenta. Si esa cuenta no estaba verificada, se anula su contraseña, para que nadie se apropie de un correo ajeno.
- El *callback* redirige a la dirección configurada en `APP_REDIRECT_URL` con un **código de un solo uso** (vence en máximo 5 minutos). El cliente lo cambia por el JWT. **El JWT nunca viaja en la URL.**
- En la entrega, `APP_REDIRECT_URL` apunta a `/api/auth/oauth/resultado`, una ruta propia que muestra el código recibido y permite probar desde el navegador. Para la revisión en clase se cambia al enlace profundo de la app.

Puede usar librerías (por ejemplo Passport) o implementar el flujo con `fetch`.

### 4.3 Sesión

Los tres métodos de ingreso entregan el **mismo tipo de JWT** (identificador de la cuenta, correo y vencimiento), firmado con `HS256` y con duración configurable en una variable de entorno.

### 4.4 Endpoints mínimos

| Método y ruta | Entrada | Resultado esperado |
| --- | --- | --- |
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | `201` y envío de la verificación. `409` si el correo ya existe. |
| `POST /api/auth/verificar` (código) o `GET /api/auth/verificar` (enlace) | `correo` y `codigo`, o `token` | `200`. `400` si es inválido, ya se usó o venció. |
| `POST /api/auth/reenviar-verificacion` | `correo` | `200`. |
| `POST /api/auth/login` | `correo`, `password` | `200` con el token. `401` (mismo mensaje para correo inexistente o clave errada). `403` si la clave es correcta pero la cuenta no está verificada. |
| `GET /api/auth/google` y `/google/callback` | — | Redirección a Google y regreso con el código de un solo uso. |
| `GET /api/auth/facebook` y `/facebook/callback` | — | Redirección a Facebook y regreso con el código de un solo uso. |
| `POST /api/auth/oauth/token` | `codigo` | `200` con el token. `401` si el código es inválido, ya se usó o venció. |
| `GET /api/auth/oauth/resultado` | `codigo` | `200` mostrando el código recibido, para probar sin la app. |
| `GET /api/auth/perfil` | Token | `200` con los datos de la cuenta, sin información sensible. |

> **Atención si reutiliza la clase 11:** allí no hay registro y el código y los scripts son para MySQL. Aquí el servicio también escribe y la base es PostgreSQL (numeral 9.4). Necesitará guardar al menos la cuenta, las identidades de Google y Facebook y los códigos de verificación.

## 5. Microservicio de gestión de personal

Mantiene el modelo de las clases 10 y 11, ahora en PostgreSQL, con las tablas `USUARIO` (personas), `TELEFONO`, `RED_SOCIAL` y `PERFIL_SOCIAL`. Las **cuentas** que inician sesión son distintas de las **personas** registradas.

| Recurso | Endpoints (todos exigen token) |
| --- | --- |
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con sus teléfonos y perfiles) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

**Reglas de negocio:**

- El borrado de personas es **lógico** (`estado = 0`) y los listados muestran solo las activas.
- La **edad se calcula** en el servidor a partir de la fecha de nacimiento, que no puede ser futura.
- Los tipos de teléfono son: Celular, Fijo, Trabajo u Otro.
- Una persona no puede tener dos perfiles en la misma red social (`409`).
- No se puede eliminar una red social que tenga perfiles asociados (`409`).
- Puede ampliar el tamaño de las columnas (por ejemplo, `url_perfil VARCHAR(45)` es corto), conservando tablas y relaciones.

## 6. Microservicio de reportes

Expone `GET /api/reportes/personas`, protegido con token, que responde un archivo PDF.

### 6.1 Obtención de los datos

- Los pide por HTTPS al microservicio de gestión de personal, reenviando el token del usuario. No se conecta a la base de datos.
- La dirección pública de ese servicio se configura en una variable de entorno.
- Tenga en cuenta que `GET /api/usuarios`, tal como está en la clase 11, devuelve los teléfonos y perfiles vacíos: combine varios endpoints o cree uno que entregue todo junto.

### 6.2 Contenido del PDF

- Título, fecha y hora de generación, correo de la cuenta que lo pidió y total de personas.
- **Todas las personas activas**, cada una con nombre completo, fecha de nacimiento, edad y ciudad.
- Sus **teléfonos**: número, tipo y si está activo.
- Sus **perfiles sociales**: nombre de la red y dirección del perfil.
- Quien no tenga teléfonos o perfiles también aparece, con el texto "Sin registros".
- Paginación ("Página X de Y"), tildes y eñes correctas, y ningún texto cortado ni superpuesto.

### 6.3 Comportamiento

- Encabezados `Content-Type: application/pdf` y `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`.
- Sin token válido: `401`.
- Si gestión de personal no responde: `502` o `503` con un mensaje en JSON, nunca un PDF incompleto.
- Si no hay personas: un PDF que lo indique.

### 6.4 Paquete de npm obligatorio

- El PDF se genera con un **paquete de npm instalado con `npm install`**, como en la clase 2. Puede elegir el que prefiera (por ejemplo `pdfkit`, `pdfmake` o `puppeteer`).
- El paquete queda declarado en `dependencies` del `package.json` de la rama `srv-reportes`, para que la plataforma lo instale al desplegar.
- El `README` indica el paquete elegido y el comando con el que se instala.
- No se acepta construir el archivo PDF a mano ni copiar el código de una librería dentro del proyecto.
- Tenga en cuenta que `puppeteer` puede exigir configuración adicional al desplegar.

## 7. Integración con React Native

La app en React Native consume el backend desplegado y se revisa en clase con otro instructor. Para que pueda usarlo:

- Respuestas en JSON (excepto el PDF y las redirecciones de OAuth).
- Sesión por encabezado `Authorization: Bearer <token>`, sin depender de cookies para usar la API.
- El mismo formato de error en los tres servicios: `{ "error": "mensaje", "detalles": [] }`.
- Direcciones, CORS y `APP_REDIRECT_URL` configurables por variables de entorno (en la app, un enlace profundo como `miapp://auth`).
- Contrato documentado: tabla de endpoints en el `README` y colección de Postman con variables para las direcciones y el token.

## 8. Requisitos técnicos y de calidad

### 8.1 Tecnología

- Node.js 20.12 o superior y Express.
- Base de datos **PostgreSQL en Supabase**, con el paquete `postgres` de las clases 7 y 8, o con `pg` (numeral 9.4).
- Supabase se usa **solo como base de datos**, sin Supabase Auth: el registro, la verificación, el ingreso con Google y Facebook y el JWT los implementa usted.
- CommonJS o ES Modules, sin mezclarlos dentro de un mismo servicio.
- Todas las consultas SQL con parámetros; nunca concatenando valores.
- Credenciales y secretos solo en variables de entorno: `.env` en local y panel de Vercel o Render en el despliegue. Nunca en el código ni en el repositorio.

### 8.2 Patrones de diseño (mínimo 3 distintos)

| Patrón (clase 6) | Ejemplo de uso posible en este proyecto |
| --- | --- |
| Strategy | Una estrategia por método de ingreso: correo, Google y Facebook. |
| Factory Method | Crear la estrategia o el generador de reportes según el tipo pedido. |
| Adapter / Repository | Convertir los perfiles de Google y Facebook a un mismo formato; aislar el SQL. |
| Facade | Un método `generarReporte()` que consulta, organiza y dibuja el PDF. |
| Observer | Un evento "cuenta registrada" que dispara el correo de verificación. |
| Singleton | Pool de conexiones o registro de eventos (*logger*) compartido. |
| Chain of Responsibility | Una cadena propia de validaciones antes de ejecutar una operación. |
| Decorator | Añadir reintentos o registro de tiempos a las llamadas entre servicios. |

- Cada patrón debe estar **implementado por usted** y usarse en el funcionamiento real, no en un ejemplo aislado.
- **No cuenta** lo que ya trae una librería (`app.use` de Express, las estrategias de Passport) ni el código de las clases 10 y 11 copiado sin cambios.
- El `README` incluye una tabla: patrón, servicio y archivo, problema que resuelve y justificación.
- Puede usar otros patrones reconocidos si los justifica.

### 8.3 Validación de datos

Todo dato que entra se valida en el servidor. Ante datos inválidos se responde `400` indicando qué campo falla. Como mínimo:

| Dato | Regla |
| --- | --- |
| Correo | Formato válido; se guarda sin espacios y en minúsculas. |
| Contraseña | Mínimo 8 caracteres, con mayúscula, minúscula y número. |
| Textos (nombres, ciudad, red) | Obligatorios cuando corresponda y sin superar el tamaño de la columna. |
| Fecha de nacimiento | Fecha real y no futura. |
| Teléfono y tipo | Entre 7 y 15 dígitos (admite `+` inicial); tipo dentro de la lista permitida. |
| Direcciones web | Deben empezar por `http://` o `https://`. |
| Identificadores | Enteros positivos. |
| Campos calculados o de control | La edad, el estado de la persona y la verificación de la cuenta no se toman de lo que envíe el cliente. |

### 8.4 Encapsulamiento de la información

- Clases del dominio con campos privados (`#`) y acceso controlado por *getters* y *setters* que validan.
- Las respuestas nunca incluyen contraseñas, hashes, códigos de verificación ni secretos.
- Cada capa cumple su función: los controladores no contienen SQL y los modelos no conocen `req` ni `res`.

### 8.5 Gestión de errores con `try / catch`

- Toda operación que pueda fallar va dentro de `try / catch`: base de datos, envío de correo, proveedores OAuth, llamadas entre servicios y generación del PDF.
- Un manejador de errores centralizado en cada servicio traduce los errores a códigos HTTP.
- El cliente nunca recibe la traza, el SQL ni datos internos; el detalle se registra en el servidor.
- Un error en una petición no puede detener el servicio.

| Código | Cuándo usarlo |
| --- | --- |
| 200 / 201 | Operación correcta / registro creado. |
| 400 | Datos inválidos o referencia inexistente. |
| 401 | Sin sesión válida o credenciales incorrectas. |
| 403 | Cuenta sin verificar. |
| 404 | Registro o ruta inexistente. |
| 409 | Registro duplicado o relacionado con otros datos. |
| 500 | Error interno no previsto. |
| 502 / 503 | Un servicio del que se depende no responde. |

## 9. Ramas y despliegue

### 9.1 Una rama por microservicio

| Rama | Contenido | ¿Se despliega? |
| --- | --- | --- |
| `main` | `README` general, scripts SQL, colección de Postman y evidencias. | No |
| `srv-autenticacion` | Solo el microservicio de autenticación. | Sí |
| `srv-gestion` | Solo el microservicio de gestión de personal. | Sí |
| `srv-reportes` | Solo el microservicio de reportes. | Sí |

- Use esos nombres de rama.
- En cada rama de servicio, `package.json` está en la raíz, junto a `.env.example`, `.gitignore` y `src/`.
- Las ramas de servicio no se fusionan entre sí ni en `main`.

### 9.2 Despliegue en Vercel o Render

- Cada rama de servicio se despliega como una aplicación independiente en **Vercel** o en **Render** (puede combinarlas), con su propia dirección pública HTTPS.
- **Render:** un *Web Service* por microservicio, eligiendo su rama; compilación con `npm install` y arranque con `npm start`.
- **Vercel:** un proyecto por microservicio. En *Settings → Environments → Production → Branch Tracking* seleccione la rama del servicio y entregue el dominio de producción: las direcciones de vista previa pueden pedir inicio de sesión en Vercel.
- La aplicación toma el puerto de la variable `PORT` (`SERVER_PORT`, de la clase 11, puede quedar para el entorno local).
- `GET /` en cada servicio responde un mensaje que confirma que está activo.
- Las variables de entorno se configuran en el panel de la plataforma, con **sus propias credenciales**.
- Los servicios se comunican por sus direcciones públicas, y los tres usan el mismo `JWT_SECRET`.

### 9.3 Lo que cambia al estar en la nube

| Tema | Qué debe tener en cuenta |
| --- | --- |
| Correo | EmailJS funciona por HTTPS, así que no lo afecta el bloqueo de puertos SMTP del plan gratuito de Render. El plan gratuito de EmailJS permite 200 envíos al mes, 2 plantillas y 1 petición por segundo; al agotar la cuota, los envíos adicionales se descartan. |
| Memoria | El servicio puede reiniciarse o ejecutarse en varias instancias. El `state` de OAuth, los códigos de un solo uso y los intentos de verificación se guardan en la base de datos (el `state` también puede ir en una cookie firmada), no en variables en memoria. |
| Archivos | No dependa de guardar archivos en el servidor: genere el PDF y envíelo directamente. |
| Suspensión | Un servicio gratuito de Render se suspende tras 15 minutos sin tráfico y tarda cerca de un minuto en volver. Dé tiempos de espera suficientes entre servicios. |

### 9.4 Base de datos: PostgreSQL en Supabase

- La base de datos en la nube es **PostgreSQL en Supabase**.
- Basta un proyecto con dos esquemas, `authentication` y `personal_management` (también puede usar dos proyectos). Cada servicio usa solo el suyo. No cree las tablas en `public`, porque Supabase puede exponerlas por su Data API.
- Conéctese por el *pooler*: la conexión directa del plan gratuito usa solo IPv6. Copie el host y el usuario (`postgres.[ref-del-proyecto]`) de la ventana *Connect*, y use conexión cifrada (SSL).
- **Render:** modo *session*, puerto 5432. **Vercel:** modo *transaction*, puerto 6543, sin sentencias preparadas (`{ prepare: false }` en `postgres`, como en la clase 7). Si en Vercel las consultas se quedan colgadas, pruebe con `pg`.
- El plan gratuito permite 2 proyectos activos y 500 MB, y pausa un proyecto tras una semana sin actividad.

**Si parte del código de las clases 10 y 11**, debe pasarlo de MySQL a PostgreSQL. La clase 7 trae un ejemplo de script adaptado (`script_homologado.sql`).

| En las clases 10 y 11 (MySQL) | En PostgreSQL |
| --- | --- |
| `mysql2` y `pool.execute` con `?` | `postgres` con plantillas `` sql`...${valor}` ``, o `pg` con `$1`, `$2`. |
| `AUTO_INCREMENT`, `DATETIME` | `GENERATED BY DEFAULT AS IDENTITY`, `TIMESTAMP` o `DATE`. |
| `resultado.insertId` | `INSERT ... RETURNING id`. |
| `ER_DUP_ENTRY` | Código `23505` (`409`). |
| `ER_NO_REFERENCED_ROW_2` y `ER_ROW_IS_REFERENCED_2` | Ambos son `23503`: distinga si insertaba o actualizaba (`400`) o si borraba (`409`). |
| Nombres como `USUARIO_id` y alias como `AS redSocialId` | Sin comillas dobles pasan a minúsculas: revise los scripts, los alias y la lectura de cada fila. |

## 10. Entregables

Envíe al instructor, antes de la fecha límite:

- El enlace del repositorio Git, accesible para el instructor, con las cuatro ramas.
- Las direcciones públicas de los tres servicios desplegados.
- Una cuenta de prueba ya verificada (correo y contraseña), por un medio privado. No la escriba en el repositorio.

El repositorio debe contener:

- El código de cada microservicio en su rama, con `.env.example` sin valores secretos y un `.gitignore` que excluya `.env` y `node_modules`.
- En `main`, un `README.md` con: descripción y diagrama; rama, plataforma y dirección de cada servicio; instalación local y pasos de despliegue; variables de entorno; configuración de Google y Facebook (direcciones de retorno) y de EmailJS (plantilla y variables); tabla de endpoints, tabla de patrones y paquete usado para el PDF.
- Scripts SQL de PostgreSQL para los dos esquemas, con datos de ejemplo ficticios.
- Colección de Postman exportada, apuntando a las direcciones desplegadas, con casos correctos y casos de error.
- Capturas en `docs/evidencias/`: despliegue de cada servicio con su rama, registro y correo de verificación recibido, ingreso con Google, ingreso con Facebook, una operación de cada recurso, errores controlados y reporte descargado. Sin secretos visibles.
- Un PDF generado por el sistema desplegado (`docs/reporte_ejemplo.pdf`).
- Historial de *commits* progresivo y con mensajes descriptivos (no un solo *commit* final).

```text
rama main                          rama srv-autenticacion
├── README.md                      ├── package.json
├── parametrization/               ├── .env.example
├── postman/                       ├── .gitignore
└── docs/                          └── src/
    ├── evidencias/
    └── reporte_ejemplo.pdf        (srv-gestion y srv-reportes: igual)
```

## 11. Condiciones y revisión en clase

### 11.1 Condiciones

- El trabajo es **individual**. La copia se trata según el Reglamento del Aprendiz SENA.
- Se califica lo que esté en las ramas del repositorio el **4 de diciembre de 2026 a las 11:59 p. m.** (hora de Colombia).
- Puede partir del código de las clases 10 y 11, adaptándolo a todo lo que pide este documento.
- El instructor califica el código y comprueba su funcionamiento en el despliegue, que opera con las **credenciales propias de cada aprendiz**. No debe entregar sus claves, ni escribirlas en el código o en el repositorio.
- Los tres servicios deben seguir activos hasta que termine la revisión en clase.
- Si un servicio no funciona desplegado, los criterios que dependen de él se califican, como máximo, en el nivel *Parcial*.
- Use datos de personas **ficticios**.
- Si la autenticación la resuelve Supabase Auth, los criterios B1 a B4 no suman puntos.

### 11.2 Revisión en clase con React Native

El proyecto totalmente funcional (la app en React Native conectada al backend desplegado) se revisa en clase con **otro instructor**, quien evalúa la parte de React Native. Esta rúbrica califica únicamente el backend.

Antes de la revisión:

- Compruebe que el proyecto de Supabase no esté pausado.
- Abra la dirección de cada servicio para activarlo.
- Cambie `APP_REDIRECT_URL` al enlace profundo de su app.
- Tenga a mano sus cuentas de Google, Facebook y correo.

### 11.3 Recomendaciones

**Despliegue desde el primer día.** Antes de programar las funciones, deje en línea una versión mínima de cada rama y pruebe la base de datos y el correo.

- **Google:** cree las credenciales OAuth en Google Cloud Console, registre la dirección HTTPS de retorno del servicio desplegado y agregue su correo como usuario de prueba.
- **Facebook:** cree la aplicación en Meta for Developers y registre la dirección de retorno. En modo desarrollo solo pueden ingresar las cuentas con un rol en la aplicación.
- **En local:** si un proveedor no acepta `http://localhost`, use un túnel HTTPS.
- **EmailJS:** conecte un servicio de correo (por ejemplo, Gmail) y cree una plantilla con variables para el destinatario (`{{to_email}}` en *To Email*) y para el código o enlace. En *Account → Security*, active las peticiones de aplicaciones que no son un navegador, que vienen desactivadas. Pruebe enviando a un correo distinto del suyo y cuide la cuota mensual.

## 12. Rúbrica de evaluación (1 a 100 puntos)

La nota es la suma de los puntos de los 25 criterios. La nota mínima es 1. Dentro de cada rango, el instructor asigna el valor según qué tan completo esté el criterio.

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

### A. Arquitectura y despliegue (22)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **A1.** Tres servicios independientes y organizados por capas | **4** · Responsabilidades claras, configuración propia y capas respetadas. | **2–3** · Hay responsabilidades mezcladas o capas incompletas. | **0–1** · Es un solo servicio o falta alguno. | 4 |
| **A2.** Separación de datos | **3** · Cada esquema lo usa un solo servicio y cada servicio verifica el token. | **2** · Hay algún cruce de responsabilidades. | **0–1** · Los servicios comparten tablas. | 3 |
| **A3.** Una rama por microservicio | **4** · Existen `main` y las tres ramas; cada rama de servicio contiene solo su microservicio y es la que se despliega. | **2–3** · Ramas con código mezclado o despliegue desde otra rama. | **0–1** · Todo está en una sola rama. | 4 |
| **A4.** Despliegue funcional en Vercel o Render | **6–7** · Los tres responden en su dirección pública, con la base de datos en Supabase, y funcionan registro, ingreso, CRUD y reporte. | **4–5** · Alguna función falla en la nube, solo funcionan dos servicios o la base de datos no está en Supabase. | **0–3** · Funciona un servicio o ninguno. | 7 |
| **A5.** Comunicación entre los servicios desplegados | **4** · El token de autenticación es aceptado por los otros dos, reportes consulta a gestión por HTTPS, las direcciones vienen de variables de entorno y se controla la demora o caída. | **2–3** · Se comunican con fallas o con direcciones fijas en el código. | **0–1** · No se comunican en el despliegue. | 4 |

### B. Microservicio de autenticación (25)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **B1.** Registro y verificación del correo | **6–7** · Registra y envía con EmailJS, desde el backend, un enlace o código con vencimiento y un solo uso; el correo llega, permite reenviar y bloquea cuentas sin verificar. | **4–5** · Verifica, pero faltan vencimiento, reenvío, límite de intentos, almacenamiento seguro o entrega a cualquier destinatario, o usa un servicio distinto de EmailJS. | **0–3** · No se envía correo o la verificación no tiene efecto. | 7 |
| **B2.** Inicio de sesión con correo y emisión del JWT | **4** · Contraseña con hash y sal, JWT con vencimiento, respuestas `401` y `403` correctas y perfil sin datos sensibles. | **2–3** · Inicia sesión, con fallas en las respuestas o en la configuración del token. | **0–1** · No funciona, o la contraseña se guarda en texto plano. | 4 |
| **B3.** OAuth 2.0 con Google | **6–7** · Flujo completo con `state`, crea o vincula la cuenta, regresa con código de un solo uso y entrega el JWT. | **4–5** · Ingresa, pero falta `state`, duplica cuentas, pone el JWT en la URL o no controla la cancelación. | **0–3** · El flujo no se completa o está simulado. | 7 |
| **B4.** OAuth 2.0 con Facebook | **6–7** · Igual que B3; además controla la cuenta que no entrega correo. | **4–5** · Ingresa, con las mismas fallas descritas en B3 o sin controlar la falta de correo. | **0–3** · El flujo no se completa o está simulado. | 7 |

### C. Microservicio de gestión de personal (12)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **C1.** Personas | **4** · CRUD completo, borrado lógico, edad calculada y detalle con teléfonos y perfiles. | **2–3** · Falta una operación o una regla. | **0–1** · Solo consulta o no funciona. | 4 |
| **C2.** Teléfonos | **2** · CRUD completo, consulta por persona y tipos controlados. | **1** · Falta una operación o una regla. | **0** · No funciona. | 2 |
| **C3.** Redes sociales y perfiles sociales | **4** · CRUD completo de ambos, con relaciones correctas y los conflictos `409`. | **2–3** · Faltan operaciones o control de duplicados y relaciones. | **0–1** · Incompleto o no funciona. | 4 |
| **C4.** Protección con JWT | **2** · Todas las rutas exigen un token válido, venga de correo, Google o Facebook. | **1** · Alguna ruta queda sin proteger o la verificación es débil. | **0** · No se protege. | 2 |

### D. Microservicio de reportes (12)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **D1.** Obtención de los datos | **3** · Toma los datos de gestión de personal y une bien personas, teléfonos y perfiles. | **2** · Obtiene datos incompletos o mal relacionados. | **0–1** · Consulta directamente la base de datos o usa datos escritos a mano. | 3 |
| **D2.** Contenido y presentación del PDF | **5** · Incluye todo lo del numeral 6.2, legible y paginado. | **3–4** · Faltan algunos datos o hay problemas de diseño (cortes, tildes, paginación). | **0–2** · Faltan teléfonos o perfiles, es ilegible o no se genera. | 5 |
| **D3.** Descarga y errores | **2** · Encabezados correctos, protegido y con respuesta clara si faltan datos o el otro servicio. | **1** · Descarga, pero no controla alguno de esos casos. | **0** · No descarga o el servicio se cae. | 2 |
| **D4.** Paquete de npm para el PDF | **2** · Genera el PDF con un paquete instalado con `npm install`, declarado en `dependencies`, documentado y funcionando en el despliegue (numeral 6.4). | **1** · Usa un paquete de npm, pero está mal declarado, sin documentar o falla al desplegar. | **0** · No usa un paquete de npm. | 2 |

### E. Patrones de diseño (12)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **E1.** Primer patrón | **4** · Bien implementado, usado en el flujo real y justificado en el `README`. | **2–3** · Implementación forzada o incompleta, o justificación débil. | **0–1** · Solo se menciona o no cuenta según el numeral 8.2. | 4 |
| **E2.** Segundo patrón (distinto) | **4** · Igual que E1. | **2–3** · Igual que E1. | **0–1** · Igual que E1, o repite un patrón. | 4 |
| **E3.** Tercer patrón (distinto) | **4** · Igual que E1. | **2–3** · Igual que E1. | **0–1** · Igual que E1, o repite un patrón. | 4 |

### F. Validaciones, encapsulamiento y errores (12)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **F1.** Validación de datos | **4** · Cumple las reglas del numeral 8.3 en todos los servicios, con `400` y detalle del campo. | **2–3** · Valida solo algunos datos o con mensajes poco claros. | **0–1** · Casi no valida. | 4 |
| **F2.** Encapsulamiento y datos protegidos | **4** · Campos privados, capas separadas, respuestas sin datos sensibles y SQL con parámetros. | **2–3** · Encapsulamiento parcial o capas mezcladas. | **0–1** · Expone datos sensibles, sube secretos al repositorio o concatena valores en SQL. | 4 |
| **F3.** Gestión de errores | **4** · `try / catch` donde puede fallar, manejador central, códigos correctos y ningún detalle interno expuesto. | **2–3** · Manejo incompleto o códigos HTTP inconsistentes. | **0–1** · Los errores detienen el servicio o llegan sin tratar. | 4 |

### G. Integración y entrega (5)

| Criterio | Completo | Parcial | Deficiente o ausente | Máx. |
| --- | --- | --- | --- | --- |
| **G1.** Listo para React Native | **3** · Formato uniforme, endpoints documentados, retorno configurable y colección de Postman contra el despliegue. | **2** · Documentación o colección incompletas, o formatos distintos entre servicios. | **0–1** · No hay documentación ni colección. | 3 |
| **G2.** Repositorio y entregables | **2** · `README` reproducible, SQL, `.env.example`, evidencias, PDF de ejemplo y *commits* progresivos. | **1** · Faltan algunos entregables o el historial es mínimo. | **0** · Faltan casi todos los entregables. | 2 |

**Total: 100 puntos**

### Resultado

| Puntaje | Resultado | Interpretación |
| --- | --- | --- |
| 90 – 100 | Aprobado · Sobresaliente | Cumple todo, con calidad y buena documentación. |
| 70 – 89 | Aprobado | La solución funciona, con detalles por mejorar. |
| 1 – 69 | No aprobado | Faltan funciones o requisitos esenciales. |

## 13. Hoja de calificación

| Aprendiz | |
| --- | --- |
| Repositorio | |
| Direcciones desplegadas | |
| Fecha de calificación | |

| Criterio | Máx. | Obtenido | Observaciones |
| --- | --- | --- | --- |
| A1. Tres servicios por capas | 4 | | |
| A2. Separación de datos | 3 | | |
| A3. Ramas | 4 | | |
| A4. Despliegue funcional | 7 | | |
| A5. Comunicación entre servicios | 4 | | |
| B1. Registro y verificación | 7 | | |
| B2. Ingreso por correo y JWT | 4 | | |
| B3. Google | 7 | | |
| B4. Facebook | 7 | | |
| C1. Personas | 4 | | |
| C2. Teléfonos | 2 | | |
| C3. Redes y perfiles | 4 | | |
| C4. Protección con JWT | 2 | | |
| D1. Obtención de datos | 3 | | |
| D2. Contenido del PDF | 5 | | |
| D3. Descarga y errores | 2 | | |
| D4. Paquete npm para el PDF | 2 | | |
| E1. Primer patrón | 4 | | |
| E2. Segundo patrón | 4 | | |
| E3. Tercer patrón | 4 | | |
| F1. Validación | 4 | | |
| F2. Encapsulamiento | 4 | | |
| F3. Gestión de errores | 4 | | |
| G1. Listo para React Native | 3 | | |
| G2. Repositorio y entregables | 2 | | |
| **Total** | **100** | | |

| Resultado | ☐ Aprobado ☐ No aprobado |
| --- | --- |
| Retroalimentación | |

---

*Fichas 3406204 y 3406211 · Node.js · SENA 2026*
