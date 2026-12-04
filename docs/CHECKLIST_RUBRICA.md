# Checklist de la rúbrica

Revisión final de los criterios A1–G2. **B4 (Facebook) queda fuera de alcance** por decisión del proyecto; por eso el máximo alcanzable es **93/100**.

| Criterio | Pts | Estado | Evidencia / nota |
| --- | --- | --- | --- |
| A1. Tres servicios independientes por capas | 4 | ✅ | `srv-autenticacion`, `srv-gestion`, `srv-reportes`; cada uno con `routes → middleware → controllers → services → models/patterns`. |
| A2. Separación de datos | 3 | ✅ | `authentication` solo lo usa auth; `personal_management` solo gestión; reportes no tiene BD y verifica el JWT. |
| A3. Una rama por microservicio | 4 | ✅ | `main` + las tres ramas; cada rama de servicio contiene solo su microservicio y es la desplegada. |
| A4. Despliegue funcional (Render + Supabase) | 7 | ✅ | Los tres `/health` responden `200`; login, CRUD y PDF verificados en producción (`docs/evidencias/smoke_test.txt`). |
| A5. Comunicación entre servicios | 4 | ✅ | JWT compartido; reportes consulta gestión por HTTPS con `GESTION_BASE_URL`; timeout y reintentos. |
| B1. Registro y verificación por correo | 7 | ✅ | Código (15 min/5 intentos) y enlace (24 h) de un solo uso y hasheados; reenvío; EmailJS desde el backend. **Pendiente:** captura del correo real recibido. |
| B2. Login con correo y JWT | 4 | ✅ | `scrypt` con sal; JWT HS256 con vencimiento; `401`/`403`; perfil sin datos sensibles. |
| B3. OAuth 2.0 con Google | 7 | ✅ | Authorization Code con `state` en BD, vinculación por correo y código de un solo uso; JWT fuera de la URL. **Pendiente:** captura del flujo completo con una cuenta Google real. |
| B4. OAuth 2.0 con Facebook | 0 | ❌ | Fuera de alcance (documentado en `PLAN.md`). |
| C1. Personas | 4 | ✅ | CRUD, borrado lógico, edad calculada y detalle con teléfonos y perfiles. |
| C2. Teléfonos | 2 | ✅ | CRUD, consulta por persona y tipos controlados. |
| C3. Redes y perfiles sociales | 4 | ✅ | CRUD de ambos, relaciones correctas y `409` en duplicados y borrado con perfiles. |
| C4. Protección con JWT | 2 | ✅ | Todas las rutas de recursos exigen token; `401` verificado. |
| D1. Obtención de los datos | 3 | ✅ | Cliente HTTPS propio; une personas, teléfonos y perfiles desde `/api/usuarios/informe`; sin BD propia. |
| D2. Contenido y presentación del PDF | 5 | ✅ | Encabezado, datos completos, "Sin registros", "Página X de Y", tildes/eñes y sin cortes. Los nombres del seed están sin tilde, pero el render las soporta (probado). |
| D3. Descarga y errores | 2 | ✅ | `application/pdf` + `Content-Disposition`; `401` sin token; PDF si no hay datos; `502`/`503` en JSON si falla gestión. |
| D4. Paquete npm para el PDF | 2 | ✅ | `pdfkit ^0.21.0` en `dependencies`, instalado con `npm install` y documentado. |
| E1. Primer patrón | 4 | ✅ | Strategy (auth) / Repository (gestión) / Facade (reportes), en el flujo real y justificados en los README. |
| E2. Segundo patrón distinto | 4 | ✅ | Observer (auth) / Chain of Responsibility (gestión) / Factory (reportes). |
| E3. Tercer patrón distinto | 4 | ✅ | Adapter (auth) / Singleton (todos) / Decorator (reportes). |
| F1. Validación de datos | 4 | ✅ | Cadenas de validación y validadores propios; `400` con `detalles` del campo. |
| F2. Encapsulamiento y datos protegidos | 4 | ✅ | Campos privados `#`, capas separadas, respuestas sin datos sensibles y SQL parametrizado. |
| F3. Gestión de errores | 4 | ✅ | `asyncHandler`, manejador central, códigos correctos y sin detalles internos al cliente. |
| G1. Listo para React Native | 3 | ✅ | Formato de error uniforme, endpoints documentados y colección de Postman contra el despliegue. |
| G2. Repositorio y entregables | 2 | ✅ | README general y por servicio, SQL, `.env.example`, Postman, evidencias, PDF de ejemplo y commits progresivos. **Pendiente:** capturas de pantalla. |
| **Total** | **93** | | **B4 fuera de alcance.** |

## Pendientes manuales antes de entregar

1. **Correo real:** registrarse con un correo propio y capturar el mensaje recibido (código y enlace) en `docs/evidencias/02_registro_correo.png`.
2. **Google:** completar el ingreso con una cuenta Google real y capturar el consentimiento, la página de resultado y el `POST /api/auth/oauth/token` `200` en `docs/evidencias/03_google.png`.
3. **Render:** capturar cada servicio con su rama y URL en `docs/evidencias/01_render_*.png`.
4. **Postman:** capturar operaciones de cada recurso y los errores `400/401/403/404/409` en `docs/evidencias/04_*.png` y `05_errores.png`.
5. **Reporte:** capturar la descarga con los encabezados en `docs/evidencias/06_reporte.png` (el PDF ya está en `docs/reporte_ejemplo.pdf`).
6. **Sin secretos:** revisar que ninguna captura muestre tokens, contraseñas, cadenas de conexión ni claves.
7. **Cuenta de prueba:** entregarla por medio privado, nunca en el repositorio.
