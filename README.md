# NexoFiscal

Base móvil del proyecto de facturación electrónica de ITLA. Usa Ionic 9, Angular 21 con componentes standalone, TypeScript 5.9 y Capacitor 8 para Android. El panel implementa la rúbrica del dashboard y la navegación reserva las rutas de los demás módulos.

## Instalación y compilación

Para el desarrollo web necesitas Git, Node.js 24 (véase `.nvmrc`) y npm. Para abrir el proyecto nativo necesitas Java 21 y Android Studio 2025.2.1 o posterior con Android SDK Platform 36, Build Tools 36.0.0 y Platform Tools.

Desde la raíz del proyecto:

```sh
npm ci
npm start
```

Abre `http://localhost:4200`. Para comprobar los tipos y generar la compilación web de producción:

```sh
npm run typecheck
npm run build
```

Capacitor usa el resultado web de Angular en `dist/nexofiscal-app/browser`. El proyecto nativo está en `android/` y conserva el ID provisional `local.nexofiscal.app`. El desarrollo y las comprobaciones de esta etapa se ejecutan en el navegador.

## Estructura MVC adaptada a Angular

Cada funcionalidad vive en `src/app/` y exporta sus rutas standalone con carga diferida. La raíz redirige a `/dashboard`.

| Funcionalidad | Carpeta | Ruta |
| --- | --- | --- |
| Arquitectura y panel | `architecture/dashboard` | `/dashboard` |
| Autenticación | `auth` | `/auth` |
| Catálogos | `catalogs` | `/catalogs` |
| Emisión | `billing` | `/billing` |
| Facturas emitidas | `invoices` | `/invoices` |
| Comunidad | `community` | `/community` |

- `models/` reúne tipos de dominio y, cuando corresponda, los tipos derivados del contrato oficial.
- `views/` contiene componentes standalone y sus plantillas.
- `controllers/` aloja la coordinación de estado y acciones de la vista mediante clases o servicios inyectables de Angular.
- `services/` aloja acceso a datos, persistencia e integraciones.

Para incorporar un módulo, trabaja desde `develop` en tu propia rama `feature/<tema>`. Implementa el código en las cuatro carpetas de tu funcionalidad y sustituye la referencia a la vista provisional en su archivo `*.routes.ts` por el componente standalone que corresponda. Conserva la ruta pública de la tabla. Usa `ModuleNavigationComponent` si necesitas la navegación común y `CourseApiService` para operaciones JSON de la API del curso.

## Mandato y API del curso

Referencias revisadas: [mandato de ITLA](https://factura.ia3x.com/final/), [Swagger oficial](https://factura.ia3x.com/apix/docs/) y [OpenAPI 1.5.0](https://factura.ia3x.com/apix/docs/openapi.yaml).

La API del curso tiene base `https://factura.ia3x.com/apix` y trabaja en DGII TesteCF. Consulta OpenAPI para confirmar los métodos, la autorización, los parámetros y el formato de respuesta de cada operación.

### HTTP compartido

`HttpClient` se registra en `src/main.ts` con los dos interceptores de `src/app/shared/http/`. `CourseApiService.request<T>()` construye la URL a partir de una ruta de la especificación y aplica un tiempo máximo de 15 segundos. De forma predeterminada exige un token de sesión. Pasa `{ authorization: 'matricula' }` en operaciones que se realicen con la matrícula del capitán y `{ authorization: 'none' }` únicamente cuando el endpoint sea público.

Los interceptores agregan el valor de `Authorization` sin prefijo `Bearer` únicamente a las URL de la API del curso. Los fallos de red, HTTP y respuestas JSON con `ok: false` se exponen como `CourseApiError` con mensaje, código, estado y plazo para reintentar cuando lo informa el servidor. Para respuestas binarias o cabeceras especiales, se puede usar `HttpClient` directamente con la URL oficial y el mismo contexto de autorización.

### Contrato para autenticación

Registra un proveedor de aplicación para `COURSE_CREDENTIALS` en `src/main.ts`. Implementa `CourseCredentials` con:

- `captainMatricula` para operaciones previas al inicio de sesión.
- `sessionToken` para leer el token actual. Usa un getter o una lectura reactiva para que el interceptor vea el valor vigente en cada solicitud.
- `onSessionExpired(expiredToken)` para invalidar la sesión si el token sigue siendo el actual y coordinar la vuelta a la pantalla de acceso. El interceptor llama este método cuando la API devuelve HTTP 401 a una solicitud con el token vigente.

El proveedor predeterminado representa una sesión ausente. Si falta la credencial, el interceptor detiene la operación protegida localmente. Mantén matrícula, token y persistencia en la implementación de autenticación y fuera del repositorio.

### Dashboard

`/dashboard` consulta `GET /estadisticas` al entrar, con el rango predeterminado del servidor. El servicio valida `resumen.facturas`, `resumen.total`, `resumen.itbis` y `por_dia`. El controlador entrega los estados de carga, sesión, error y datos, y transforma `periodo` y `cantidad` en barras ordenadas por fecha. La vista muestra los dos importes en pesos dominicanos, el conteo y el gráfico diario con fechas y valores visibles. Conserva los días de cero del servidor, informa si faltan datos y respeta la espera indicada por HTTP 429 antes de habilitar el reintento.

Para verificar con datos reales se requiere conectar un proveedor de sesión autorizado. Con el proveedor predeterminado, el panel indica que debe iniciarse sesión. La UI y el transporte se pueden verificar localmente con respuestas simuladas.

## Git y CI

El repositorio del equipo es público en [Georgina202/nexofiscal-app](https://github.com/Georgina202/nexofiscal-app). La implementación del panel se trabaja en `feature/dashboard`.

- `main` conserva las versiones estables.
- `develop` integra las contribuciones del equipo.
- Cada trabajo parte de `develop` en una rama `feature/<tema>` y vuelve por pull request. Las entregas pasan de `develop` a `main`.

GitHub Actions instala desde el archivo de bloqueo, verifica TypeScript y compila la versión web de producción. El flujo se activa en cambios a `main`, `develop` y `feature/**`, y en pull requests dirigidos a `main` o `develop`.
