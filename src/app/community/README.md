# Módulo Comunidad

Implementa noticias, videos de YouTube y foro usando exclusivamente los contratos de OpenAPI 1.5.0 de `https://factura.ia3x.com/apix`.

## Endpoints

- `GET /noticias?pagina=1&por_pagina=10`
- `GET /noticias/{id}`
- `GET /videos`
- `GET /foro/preguntas?buscar=&alcance=todos&pagina=1`
- `GET /foro/preguntas/{id}`
- `POST /foro/preguntas`
- `POST /foro/preguntas/{id}/respuestas`

## Dependencia de autenticación

Comunidad reutiliza `CourseApiService`, `SessionStore` y los interceptores funcionales registrados en `src/main.ts`. No almacena tokens, no construye el encabezado `Authorization` y no implementa un segundo sistema de sesión.

Los modos usados según OpenAPI son:

- `GET /noticias`, `GET /noticias/{id}` y `GET /videos`: matrícula.
- Consultas `GET` del foro: matrícula.
- Publicar preguntas y respuestas: token de sesión.

La ruta global `/community` está protegida por `requireSession`. Además, si una operación detecta una sesión inválida, su estado visual enlaza directamente a `/auth/login` con el parámetro `returnUrl` correspondiente.

### Contrato pendiente de navegación

Cuenta y sesión debe conservar `returnUrl` en estos dos casos:

1. Cuando `requireSession` envía una ruta protegida al login.
2. Cuando el interceptor detecta que un token expiró durante una pantalla activa.

Después de un login correcto —y del cambio obligatorio de clave cuando aplique— debe navegar a ese destino interno. Las pantallas de Comunidad ya generan el parámetro; no deben aceptar destinos externos ni rutas que comiencen por `//`.

## Prueba controlada

1. Iniciar sesión con una cuenta válida cuando el módulo de autenticación esté integrado.
2. Abrir `/community` y comprobar noticias, detalle, refresco e imagen alternativa.
3. Abrir Videos y reproducir un elemento dentro de la aplicación.
4. Abrir Foro, buscar y consultar una pregunta.
5. Publicar una pregunta y una respuesta con contenido de prueba autorizado.
6. Confirmar las llamadas en la bitácora académica.

No se deben ejecutar los POST con credenciales reales sin autorización del equipo.
