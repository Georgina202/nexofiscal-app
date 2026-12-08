# Pruebas del dashboard

Ruta: `/dashboard`. API: `GET /estadisticas`. Las pruebas simuladas interceptan la solicitud en Chromium. La prueba real usó una sesión de IA3X en una copia local temporal, con una cuenta sin facturas.

| ID | Caso | Pasos | Resultado esperado | Resultado |
| --- | --- | --- | --- | --- |
| DASH-01 | Cuenta nueva en IA3X | Abrir el panel con una sesión real de una cuenta sin facturas. | RD$0.00 facturados, RD$0.00 de ITBIS, 0 facturas y serie diaria en cero con aviso. | Verificado con IA3X. |
| DASH-02 | Carga y resumen | Retener la respuesta simulada y devolver una serie desordenada de 0, 2 y 4 facturas. | Indicador de carga, resumen correcto, fechas en orden y barras de 0 %, 50 % y 100 %. | Verificado en Chromium con datos simulados. |
| DASH-03 | Sesión ausente o expirada | Abrir sin sesión y repetir con HTTP 401 simulado. | Sin sesión se pide iniciar sesión; ante 401 se notifica al proveedor de sesión. | Verificado en Chromium con datos simulados. |
| DASH-04 | Límite de solicitudes | Devolver HTTP 429 con `Retry-After` y pulsar Reintentar al habilitarse. | El botón espera el plazo del servidor y el reintento manual carga el resumen. | Verificado en Chromium con datos simulados. |
| DASH-05 | Respuesta inválida | Devolver un resumen mal formado y luego un JSON con `ok: false`. | Mensaje de error visible y opción de reintentar. | Verificado en Chromium con datos simulados. |
| DASH-06 | Validación en Android | Con el proveedor definitivo, iniciar sesión y abrir el panel en un APK instalado en un celular. | Resumen visible y solicitud registrada en la bitácora de IA3X. | Pendiente de integración de autenticación y prueba en celular. |
| DASH-07 | Facturas reales | Abrir el panel con una cuenta de prueba que tenga facturas emitidas y comparar con la API. | Montos y gráfico coinciden con las estadísticas de IA3X. | Pendiente de datos reales distintos de cero. |

La llamada real ya se confirmó en el navegador. Falta cotejar esa llamada con la bitácora del portal.

La comprobación de diseño en Chromium a 360 px verificó la tarjeta azul marino del total, la tarjeta blanca de ITBIS, las barras verdes y el texto de 14 px en el gráfico.
