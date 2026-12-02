# NexoFiscal

Base móvil del proyecto de facturación electrónica de ITLA. Usa Ionic 9, Angular 21 con componentes standalone, TypeScript 5.9 y Capacitor 8 para Android. Las pantallas iniciales permiten recorrer los módulos pendientes con el tema y los recursos predeterminados.

## Instalación y compilación

Requisitos: Git, Node.js 24 (véase `.nvmrc`), npm, Java 21 y Android Studio 2025.2.1 o posterior. En **SDK Manager**, instala Android SDK Platform 36, Build Tools 36.0.0 y Platform Tools.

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

Para compilar Android en macOS, ajusta estas rutas si tu instalación está en otra ubicación:

```sh
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
npm run android:debug
npm run android:open
```

El APK de depuración se genera en `android/app/build/outputs/apk/debug/app-debug.apk`. `android:debug` compila la web, la sincroniza con Capacitor y ejecuta Gradle; `android:open` abre el proyecto nativo en Android Studio. El ID de aplicación `local.nexofiscal.app` es provisional.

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

Las cuatro carpetas están preparadas en cada funcionalidad. Por ahora sus rutas cargan una vista provisional compartida.

## Mandato y API del curso

Se revisaron el [mandato de ITLA](https://factura.ia3x.com/final/), el [Swagger oficial](https://factura.ia3x.com/apix/docs/) y la [especificación OpenAPI 1.5.0](https://factura.ia3x.com/apix/docs/openapi.yaml) el 2 de diciembre de 2026.

- La API del curso tiene base `https://factura.ia3x.com/apix` y trabaja en DGII TesteCF. La entrega se evalúa con un APK instalable y la bitácora del portal.
- El mandato indica usar la matrícula del capitán en `Authorization` antes del inicio de sesión y el token de sesión en el mismo encabezado después, sin prefijo `Bearer`.
- Para implementar una operación, consulta en OpenAPI su método, autenticación, parámetros, contenido y respuestas. La base actual contiene únicamente rutas de navegación locales.
- El mandato reserva el icono final para las caras o avatares del equipo.

## Git y CI

El nombre propuesto para GitHub es `nexofiscal-app`. El propietario y la visibilidad se acuerdan antes de publicar.

- `main` conserva las versiones estables.
- `develop` integra las contribuciones del equipo.
- Cada trabajo parte de `develop` en una rama `feature/<tema>` y vuelve por pull request. Las entregas pasan de `develop` a `main`.

GitHub Actions verifica TypeScript y compila la aplicación web y el APK de depuración en cambios a `main` y `develop` y en los pull requests dirigidos a esas ramas. El APK queda adjunto a la ejecución.
