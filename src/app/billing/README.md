# Módulo de Emisión de facturas

Responsable: Elnni · Rúbrica: **III. Emitir factura (4 puntos)** · Ruta: `/billing/new`

Emite facturas electrónicas **31 (Crédito fiscal)** y **32 (Consumo)** en DGII TesteCF, en tres pasos:

1. **Comprobante y cliente.** Tipo 31 o 32. El 31 exige un cliente con RNC de 9 u 11 dígitos; en el 32 el cliente es opcional (consumidor final).
2. **Productos y cantidades.** Búsqueda de productos del catálogo, cantidades y forma de pago.
3. **ITBIS y total.** Totales oficiales de la API (`/facturas/calcular`) antes de confirmar. Al emitir se toma la ubicación GPS del teléfono.

Después de emitir muestra el NCF, el total y la respuesta de la DGII. Si la factura queda `enviado`, consulta `/facturas/{id}/estado` cada 3 segundos hasta `es_final: true` (máximo ~2 minutos), y deja reintentar la consulta.

## Endpoints

| Endpoint | Para qué |
| --- | --- |
| `GET /clientes?q=` | Buscar el cliente (paso 1) |
| `GET /productos?q=&activo=true` | Buscar productos (paso 2) |
| `POST /facturas/calcular` | Subtotal, ITBIS por tasa, total y avisos (paso 3) |
| `POST /facturas` | Emitir con `cliente_id`, `producto_id`, `cantidad`, `latitud`, `longitud`, `forma_pago` y `uid` |
| `GET /facturas/{id}/estado` | Estado final en la DGII |

Todas usan el token de sesión a través de `CourseApiService`.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `models/factura.ts` | Tipos tomados del Swagger (FacturaNueva, Calculo, Factura, estado) |
| `services/facturas.service.ts` | Calcular, emitir y seguir el estado; valida cada respuesta |
| `services/catalogo-emision.service.ts` | Búsqueda de clientes y productos. **Temporal:** se reemplaza por los servicios de Catálogos cuando existan |
| `services/ubicacion.service.ts` | GPS del teléfono con mensajes claros si falta el permiso |
| `controllers/nueva-factura.controller.ts` | Estado de los 3 pasos, validaciones, emisión y consulta de estado |
| `views/nueva-factura.page.*` | Pantalla según `docs/GUIA_DE_DISENO.md` |

## Reglas que cumple

- **Sin duplicados:** cada factura lleva un `uid`. Si la emisión falla y se reintenta sin cambios, la API no crea otra factura.
- **Límite de 10 emisiones por minuto:** ante un 429, el botón Emitir se desactiva el tiempo que indica la API.
- **Sin sesión:** la pantalla muestra "Inicia sesión" en lugar de fallar.
- **Sin bucles:** la consulta de estado se detiene al llegar a un estado final, al salir de la pantalla o a los ~2 minutos.

## Dependencias

- `src/app/shared/http/*` (rama `feature/dashboard`).
- Permisos de ubicación en `android/app/src/main/AndroidManifest.xml` (incluidos en este cambio).
- Para probar contra la API real hace falta el login del módulo de Autenticación y tener al menos un producto creado.
