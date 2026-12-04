# Evidencias del sistema desplegado

Esta carpeta reúne las pruebas del backend en producción. El reporte de ejemplo generado por el servicio está en [`../reporte_ejemplo.pdf`](../reporte_ejemplo.pdf) y el resumen de la prueba de humo en [`smoke_test.txt`](./smoke_test.txt).

## Lista de verificación

| # | Evidencia | Archivo sugerido | Estado |
| --- | --- | --- | --- |
| 1 | Render: cada servicio con su rama y URL (3 capturas) | `01_render_auth.png`, `01_render_gestion.png`, `01_render_reportes.png` | Pendiente (captura) |
| 2 | Registro `201` y correo de verificación recibido (código/enlace) | `02_registro_correo.png` | Pendiente (captura) |
| 3 | Ingreso con Google: consentimiento y página de resultado con el código + `POST /api/auth/oauth/token` `200` | `03_google.png` | Pendiente (captura) |
| 4 | Operación de cada recurso (`200`/`201`): usuarios, teléfonos, redes, perfiles | `04_usuarios.png`, `04_telefonos.png`, `04_redes.png`, `04_perfiles.png` | Pendiente (captura) |
| 5 | Errores controlados: `400`, `401`, `403`, `404`, `409` (y `502`/`503` si se detiene gestión) | `05_errores.png` | Pendiente (captura) |
| 6 | Reporte descargado y encabezados `application/pdf` + `Content-Disposition` | `06_reporte.png` | Parcial (PDF incluido) |
| 7 | Prueba de humo automatizada (salud, `401`, login, informe, PDF) | `smoke_test.txt` | Incluida |

## Reglas para las capturas

- No mostrar **tokens**, contraseñas, cadenas de conexión ni claves de EmailJS/Google.
- Usar la cuenta de prueba entregada por medio privado; no escribirla en el repositorio.
- Las capturas deben verse legibles: URL, método, código de estado y cuerpo de la respuesta.

## Reproducir la prueba de humo

El archivo `smoke_test.txt` se generó contra las URLs de Render. Para repetirla, ejecutar las solicitudes de la colección de Postman (`postman/persona_manage.postman_collection.json`) o los `curl` descritos en el `README` general.
