# NexoFiscal · Guía de desarrollo del equipo

> Cómo se construye NexoFiscal, quién hace qué y en qué orden.
> Esta guía es obligatoria junto con la [Guía de diseño](./GUIA_DE_DISENO.md).
> Si algo no está aquí, se pregunta en el grupo **antes** de programarlo.

La meta es simple: **seis personas, una sola app**. Nadie hace "algo por allá y algo por aquí": todos seguimos la misma estructura, las mismas reglas y el mismo orden.

---

## Índice

1. [Mapa de documentos](#1-mapa-de-documentos)
2. [Qué vamos a construir](#2-qué-vamos-a-construir)
3. [Equipo y responsabilidades](#3-equipo-y-responsabilidades)
4. [Preparar tu computadora](#4-preparar-tu-computadora)
5. [Arquitectura y carpetas](#5-arquitectura-y-carpetas)
6. [Cómo construir una pantalla paso a paso](#6-cómo-construir-una-pantalla-paso-a-paso)
7. [Reglas de la API del curso](#7-reglas-de-la-api-del-curso)
8. [Endpoints por módulo](#8-endpoints-por-módulo)
9. [Flujo de trabajo con Git](#9-flujo-de-trabajo-con-git)
10. [Definición de terminado](#10-definición-de-terminado)
11. [Pruebas](#11-pruebas)
12. [Fases y orden de trabajo](#12-fases-y-orden-de-trabajo)
13. [Comunicación](#13-comunicación)
14. [Entregables y defensa](#14-entregables-y-defensa)
15. [Lo que NO se hace](#15-lo-que-no-se-hace)

---

## 1. Mapa de documentos

| Documento | Para qué sirve | Cuándo leerlo |
| --- | --- | --- |
| [Mandato del proyecto](https://factura.ia3x.com/final/) | Lo que pide el profesor y cómo se evalúa | Antes de empezar |
| `docs/GUIA_DE_DESARROLLO.md` (este) | Cómo trabajamos y cómo se programa | Antes de empezar y cada vez que haya dudas |
| `docs/GUIA_DE_DISENO.md` | Colores, tipografía, componentes y navegación | Antes de crear cualquier pantalla |
| `README.md` | Instalación rápida y resumen técnico | Al clonar el repo |
| [Swagger de la API](https://factura.ia3x.com/apix/docs/) | Detalle de cada endpoint | Antes de programar cada llamada |
| [App de muestra](https://factura.ia3x.com/final/app/) | Ejemplo de cómo debe funcionar | Para entender un flujo |

---

## 2. Qué vamos a construir

Una app **Android** de facturación electrónica que emite facturas **reales** en el ambiente de pruebas de la DGII (TesteCF) usando la API del curso.

- **Tecnología:** Ionic 9 + Angular 21 (componentes standalone) + TypeScript 5.9 + Capacitor 8.
- **Entrega:** un APK instalable, público y descargable.
- **Evaluación:** 20 puntos. Cada módulo cuenta **solo** si:
  1. funciona en el APK instalado en el celular del profesor,
  2. se defiende en vivo, y
  3. sus llamadas aparecen en la bitácora del portal ("Llamadas al API").

### Módulos de la rúbrica

| # | Módulo | Puntos | Qué exige |
| --- | --- | --- | --- |
| I | Cuenta y sesión | 3 | Registro, login, recuperar clave (mostrar temporal y obligar a cambiarla), cambiar clave, cerrar sesión. Sesión persistente y vuelta al login ante 401 |
| II | Clientes y productos | 3 | Listar con búsqueda, crear, editar, eliminar. Consulta de RNC en la DGII al crear un cliente |
| III | Emitir factura | 4 | Facturas 31 y 32, cliente, productos, cantidades, totales previos, GPS, emisión, resultado DGII y estado hasta final |
| IV | Mis facturas | 3 | Lista paginada, detalle con ítems y estado, PDF, compartir, mapa con un marcador por factura |
| V | Dashboard | 2 | Resumen (total, ITBIS, cantidad) y al menos un gráfico |
| VI | Cámara y notas | 2 | Foto de perfil y al menos una de: adjuntar foto o firma, nota de crédito o verificar por QR |
| VII | Contenido y comunidad | 2 | Noticias (lista y detalle con foto), videos (miniatura y reproducción), foro (ver, preguntar, responder) |
| VIII | Calidad y presentación | 1 | Diseño consistente, icono con las caras del equipo, carga, errores claros y validación |

---

## 3. Equipo y responsabilidades

| Integrante | Módulo del equipo | Rúbrica | Carpeta | Prefijo de rama |
| --- | --- | --- | --- | --- |
| Georgina | Dashboard (Inicio) | V | `src/app/architecture/dashboard` | `feature/dashboard-*` |
| Ismael | Autenticación, seguridad y perfil | I + foto de perfil (VI) | `src/app/auth` | `feature/auth-*` |
| Evelyn | Clientes y productos | II | `src/app/catalogs` | `feature/catalogs-*` |
| Elnni | Emisión de facturas | III | `src/app/billing` | `feature/billing-*` |
| Geremy | Historial, documentos y mapa | IV + segunda parte de VI | `src/app/invoices` | `feature/invoices-*` |
| Franel | Noticias, videos y comunidad | VII | `src/app/community` | `feature/community-*` |
| Todos | Calidad y presentación | VIII | `src/app/shared` | `feature/shared-*` |

### Roles transversales

| Rol | Quién | Responsabilidad |
| --- | --- | --- |
| Capitán(a) | Por confirmar | Registra el equipo en el foro, su matrícula va en la API, pasa `develop` a `main` y publica el APK |
| Dueña del repositorio | Georgina | Permisos, protección de ramas, colaboradores |
| Responsable de lo compartido | El capitán | `main.ts`, rutas principales, `shared/http`, tema, barra de navegación, dependencias |

> **Pendiente:** el mandato permite equipos de 2, 3, 5 o 7 integrantes. Somos 6: hay que confirmarlo con el profesor antes de registrarnos en el foro.

---

## 4. Preparar tu computadora

### Requisitos

- Git
- Node.js 24 (ver `.nvmrc`) y npm
- Para Android: Java 21 y Android Studio con SDK Platform 36, Build Tools 36.0.0 y Platform Tools

### Primera vez

```sh
git clone https://github.com/Georgina202/nexofiscal-app.git
cd nexofiscal-app
git checkout develop
npm ci
npm start
```

Abre `http://localhost:4200` y navega hasta la pantalla de tu módulo.

### Comandos del día a día

| Comando | Para qué |
| --- | --- |
| `npm start` | App en el navegador con recarga automática |
| `npm run typecheck` | Revisa errores de TypeScript |
| `npm run build` | Compila la versión de producción |
| `npm run android:debug` | Compila el APK de depuración |
| `npm run android:open` | Abre el proyecto en Android Studio |

> Usa siempre `npm ci`, no `npm install`, para no cambiar `package-lock.json` sin querer.

---

## 5. Arquitectura y carpetas

Cada módulo es una carpeta en `src/app/` con la misma estructura MVC:

```
src/app/
├── architecture/dashboard/   ← Georgina (ejemplo de referencia ya implementado)
├── auth/                     ← Ismael
├── catalogs/                 ← Evelyn
├── billing/                  ← Elnni
├── invoices/                 ← Geremy
├── community/                ← Franel
└── shared/                   ← compartido (solo por PR con aviso)
    ├── http/                 ← conexión a la API (CourseApiService, errores, interceptores)
    ├── navigation/           ← lista de módulos y pantallas del menú
    └── views/                ← componentes comunes (navegación, carga, vacío, error)

<modulo>/
├── models/        ← tipos e interfaces de los datos
├── services/      ← llamadas a la API
├── controllers/   ← estado y lógica de cada pantalla
├── views/         ← páginas (.page.ts / .html / .scss)
└── <modulo>.routes.ts
```

### Cómo fluye la información

```
Vista (page)  →  Controlador  →  Servicio  →  CourseApiService  →  API del curso
     ↑               │
     └── estado ─────┘   (cargando / vacío / error / datos)
```

- **La vista** solo muestra y reacciona a clics. No llama a la API.
- **El controlador** guarda el estado de la pantalla y decide qué hacer.
- **El servicio** habla con la API y valida la respuesta.
- **`CourseApiService`** pone la URL base, el encabezado `Authorization`, el tiempo máximo y convierte los errores.

**Ejemplo a copiar:** `src/app/architecture/dashboard` (modelo, servicio que valida, controlador con estados y vista con Ionic).

### Archivos compartidos

| Archivo | Quién lo cambia |
| --- | --- |
| `src/main.ts`, `src/app/app.routes.ts` | Capitán |
| `src/app/shared/http/*` | Capitán, por PR pequeño |
| `src/app/shared/navigation/app-modules.ts` | Cada quien solo la entrada de su módulo |
| `src/app/auth/services/session.store.ts` | Solo Ismael; los demás solo lo leen |
| `src/theme/variables.scss`, `src/global.scss` | Capitán (ver Guía de diseño) |
| `package.json`, `package-lock.json` | Capitán; se pide en el grupo antes |

**Reutilizar, no copiar:** si necesitas algo de otro módulo, lo importas de su carpeta `models/` o `services/`. Por ejemplo, Emisión usa `ClientesService` y `ProductosService` de Catálogos.

---

## 6. Cómo construir una pantalla paso a paso

Ejemplo: la lista de clientes de Catálogos. Los campos de la API son **ilustrativos**: confírmalos en el Swagger.

### Paso 1 · Modelo (`catalogs/models/cliente.ts`)

```ts
export interface Cliente {
  readonly id: number;
  readonly rnc: string;
  readonly nombre: string;
  readonly correo?: string;
}
```

### Paso 2 · Servicio (`catalogs/services/clientes.service.ts`)

```ts
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import { Cliente } from '../models/cliente';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly api = inject(CourseApiService);

  listar(buscar = ''): Observable<Cliente[]> {
    return this.api
      .request<{ clientes: Cliente[] }>('GET', '/clientes', { params: buscar ? { buscar } : {} })
      .pipe(map(respuesta => respuesta.clientes));
  }

  crear(cliente: Omit<Cliente, 'id'>): Observable<Cliente> {
    return this.api.request<Cliente>('POST', '/clientes', { body: cliente });
  }
}
```

### Paso 3 · Controlador (`catalogs/controllers/clientes.controller.ts`)

```ts
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { Cliente } from '../models/cliente';
import { ClientesService } from '../services/clientes.service';

type EstadoClientes =
  | { kind: 'loading' }
  | { kind: 'empty' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; clientes: readonly Cliente[] };

@Injectable()
export class ClientesController {
  private readonly service = inject(ClientesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly estado = signal<EstadoClientes>({ kind: 'loading' });

  cargar(buscar = ''): void {
    this.estado.set({ kind: 'loading' });
    this.service.listar(buscar).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: clientes => this.estado.set(clientes.length ? { kind: 'ready', clientes } : { kind: 'empty' }),
      error: (error: unknown) => this.estado.set({ kind: 'error', message: normalizeCourseError(error).message }),
    });
  }
}
```

### Paso 4 · Vista (`catalogs/views/clientes.page.ts` + `.html` + `.scss`)

```ts
import { Component, inject } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { ClientesController } from '../controllers/clientes.controller';

@Component({
  imports: [IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar],
  providers: [ClientesController],
  templateUrl: './clientes.page.html',
  styleUrl: './clientes.page.scss',
})
export class ClientesPage {
  protected readonly controller = inject(ClientesController);

  ionViewWillEnter(): void {
    this.controller.cargar();
  }
}
```

```html
<ion-header><ion-toolbar><ion-title>Clientes</ion-title></ion-toolbar></ion-header>
<ion-content class="ion-padding">
  @let estado = controller.estado();
  @switch (estado.kind) {
    @case ('loading') { <p role="status"><ion-spinner /> Cargando clientes…</p> }
    @case ('empty') { <p>Aún no tienes clientes.</p> }
    @case ('error') {
      <p role="alert">{{ estado.message }}</p>
      <ion-button (click)="controller.cargar()">Reintentar</ion-button>
    }
    @case ('ready') {
      <ion-list>
        @for (cliente of estado.clientes; track cliente.id) {
          <ion-item><ion-label>{{ cliente.nombre }}<p>{{ cliente.rnc }}</p></ion-label></ion-item>
        }
      </ion-list>
    }
  }
</ion-content>
```

### Paso 5 · Ruta (`catalogs/catalogs.routes.ts`)

Se cambia la vista provisional por la página real. La ruta pública no cambia.

```ts
import { requireSession } from '../auth/services/session.guard';

{
  path: 'customers',
  title: 'Clientes',
  canActivate: [requireSession],
  loadComponent: () => import('./views/clientes.page').then(m => m.ClientesPage),
},
```

### Convenciones de nombres

| Qué | Formato | Ejemplo |
| --- | --- | --- |
| Archivos | `kebab-case` + tipo | `nueva-factura.page.ts`, `facturas.service.ts` |
| Clases | `PascalCase` + tipo | `NuevaFacturaPage`, `FacturasService` |
| Variables y métodos | `camelCase`, en español | `cargarFacturas()`, `totalItbis` |
| Rutas | inglés, en minúscula | `/billing/new`, `/invoices/history` |
| Textos visibles | español | "Nueva factura" |

---

## 7. Reglas de la API del curso

Base: `https://factura.ia3x.com/apix` · Ambiente: DGII TesteCF (facturas reales de prueba).

| Regla | Cómo se cumple |
| --- | --- |
| Todas las llamadas pasan por `CourseApiService` | Nunca uses `fetch` ni escribas la URL base a mano |
| Antes del login: `Authorization: MATRÍCULA` del capitán | `request(..., { authorization: 'matricula' })` (registro, login, recuperar clave) |
| Después del login: `Authorization: <token>` sin "Bearer" | Es el valor por defecto; no tienes que hacer nada |
| Endpoints públicos | `{ authorization: 'none' }`, solo si el Swagger lo dice |
| Token y claves nunca en el código | El token lo guarda `SessionStore` (módulo de Ismael) |
| Respuestas con `ok: false` | Se muestra el texto de `error` al usuario (ya viene en `CourseApiError.message`) |
| Sesión vencida (401) | `SessionStore` cierra la sesión y lleva al login automáticamente |
| Límites: 120 llamadas/min, 10 emisiones/min (200/día), 20 logins/min | Nunca llamar en bucle. Ante 429 esperar `reintentar_en` (ya viene en `CourseApiError.retryAfterSeconds`) |
| Imágenes | `multipart/form-data`, campo `foto` o `archivo`, máximo 6 MB |
| Facturas con GPS real | `@capacitor/geolocation` al emitir |
| Matrícula demo `99999999` | No cuenta para la nota. Usamos la del capitán |
| No hacer pruebas en bucle ni cientos de facturas | Las facturas son reales en TesteCF |

### Consultar el estado de una factura

La DGII responde `enviado` (tipo 31) o `aceptado` (tipo 32 menor de RD$250,000). Se consulta `/estado` **cada 3 segundos** hasta `es_final: true`, con un tope y cancelando al salir de la pantalla:

```ts
timer(0, 3000).pipe(
  exhaustMap(() => this.api.request<EstadoFactura>('GET', `/facturas/${id}/estado`)),
  takeWhile(estado => !estado.es_final, true),
  take(40), // máximo ~2 minutos
  takeUntilDestroyed(this.destroyRef),
);
```

### Plugins de Capacitor

El capitán los instala todos juntos en un solo PR al inicio.

| Necesidad | Plugin | Módulo |
| --- | --- | --- |
| Guardar la sesión | `@capacitor/preferences` (o un plugin de almacenamiento cifrado compatible con Capacitor 8, si el equipo lo valida) | Auth |
| Foto de perfil y adjuntos | `@capacitor/camera` | Auth, Historial |
| Ubicación GPS | `@capacitor/geolocation` | Emisión |
| Compartir | `@capacitor/share` | Historial |
| Abrir PDF | `@capacitor/browser` | Historial |
| Mapa | `leaflet` (OpenStreetMap) | Historial |

---

## 8. Endpoints por módulo

Antes de programar cada uno, confirma en el [Swagger](https://factura.ia3x.com/apix/docs/) método, parámetros, cuerpo y respuesta.

| Módulo | Responsable | Endpoints |
| --- | --- | --- |
| Autenticación | Ismael | `POST /usuarios`, `POST /auth/login`, `/auth/reset`, `/auth/cambiar-clave`, `/auth/logout`, `GET /auth/me`, `POST /auth/me/foto` |
| Clientes y productos | Evelyn | `GET/POST /clientes`, `PUT/DELETE /clientes/{id}`, `GET /rnc/{rnc}`, `GET/POST /productos`, `PUT/DELETE /productos/{id}`, `GET /catalogos` |
| Emisión | Elnni | `POST /facturas/calcular`, `POST /facturas`, `GET /facturas/{id}/estado` |
| Historial | Geremy | `GET /facturas`, `GET /facturas/{id}`, `GET /facturas/{id}/pdf`, `POST /facturas/{id}/compartir`, y al menos uno de: `POST /facturas/{id}/adjuntos`, `POST /facturas/{id}/nota-credito`, `GET /facturas/verificar` |
| Dashboard | Georgina | `GET /estadisticas` (ya implementado) |
| Comunidad | Franel | `GET /noticias`, `GET /noticias/{id}`, `GET /videos`, `GET/POST /foro/preguntas` |

---

## 9. Flujo de trabajo con Git

### Ramas

| Rama | Para qué | Cómo se actualiza |
| --- | --- | --- |
| `main` | Versión estable y entregas | Solo el capitán, desde `develop` |
| `develop` | Integración de todo el equipo | Solo por pull request aprobado |
| `feature/<modulo>-<tema>` | Una tarea concreta | Su autor |

`main` y `develop` están protegidas: **nadie sube cambios directo**.

### Paso a paso de cada tarea

1. Toma un issue del tablero y muévelo a *En progreso*.
2. Actualiza `develop`:
   ```sh
   git checkout develop
   git pull
   ```
3. Crea tu rama:
   ```sh
   git checkout -b feature/catalogs-lista-clientes
   ```
4. Programa **solo dentro de la carpeta de tu módulo**.
5. Haz commits pequeños:
   ```sh
   git add .
   git commit -m "catalogs: agrega lista de clientes con búsqueda"
   ```
6. Antes de abrir el PR, trae lo último de `develop` y verifica:
   ```sh
   git pull origin develop
   npm run typecheck
   npm run build
   ```
7. Sube tu rama y abre el PR hacia **`develop`**:
   ```sh
   git push -u origin feature/catalogs-lista-clientes
   ```
8. Pide revisión a alguien de **otro módulo** y mueve el issue a *En revisión*.
9. Cuando lo aprueben y el CI esté en verde: *Squash and merge* y borra la rama.

### Formato de commits

`<modulo>: <qué hace, en presente>`

| Bien | Mal |
| --- | --- |
| `billing: agrega cálculo de totales previos` | `cambios` |
| `auth: guarda la sesión al iniciar` | `arreglé lo del login ya funciona` |
| `shared: agrega componente de estado vacío` | `update` |

Módulos válidos: `auth`, `catalogs`, `billing`, `invoices`, `dashboard`, `community`, `shared`, `docs`, `ci`.

### Reglas del pull request

- Un PR = una pantalla o una funcionalidad. Más de ~400 líneas → se divide.
- Descripción con: qué hace, endpoints que usa, capturas y el checklist de la [Guía de diseño](./GUIA_DE_DISENO.md#10-checklist-de-diseño-para-cada-pr).
- Se revisa en menos de 24 horas.
- No se integra si el CI falla o si tiene conflictos.
- Un cambio en un archivo compartido va en su propio PR y se avisa en el grupo.

### Si hay conflictos

1. `git pull origin develop` en tu rama.
2. Resuelve los archivos marcados. Si el conflicto está en un archivo de otro módulo o compartido, **pregunta a su responsable** antes de decidir.
3. `npm run typecheck && npm run build`, commit y push.

---

## 10. Definición de terminado

Una tarea está **terminada** solo si cumple todo esto:

- [ ] Funciona en el navegador **y** en el APK instalado en un celular.
- [ ] Usa `CourseApiService` y las llamadas aparecen en la bitácora del portal.
- [ ] Maneja cargando, vacío, error y espera por límite (429).
- [ ] Valida formularios con mensajes claros.
- [ ] Cumple la Guía de diseño (variables del tema, sin colores sueltos).
- [ ] `npm run typecheck` y `npm run build` sin errores.
- [ ] No hay tokens, claves ni `console.log` de depuración en el código.
- [ ] Revisado y aprobado por alguien de otro módulo.
- [ ] Integrado en `develop` e issue movido a *Hecho*.

---

## 11. Pruebas

Como las facturas son reales en TesteCF, las pruebas son **pocas y planificadas**, no en bucle.

### Antes de cada PR (el autor)

- Probar el camino feliz y al menos un error (campo vacío, sin internet, sesión vencida).
- Revisar en la bitácora del portal que la llamada se registró.

### Casos de prueba por módulo

Cada responsable escribe sus casos en `docs/pruebas/<modulo>.md` con este formato:

| ID | Caso | Pasos | Resultado esperado | Resultado |
| --- | --- | --- | --- | --- |
| CAT-01 | Crear cliente con RNC válido | Catálogos → Agregar → RNC → Guardar | El nombre se completa desde la DGII y el cliente aparece en la lista | ✅ / ❌ |

### Antes de cada entrega (todos)

1. Instalar el APK limpio en un celular real.
2. Recorrer: registro → login → crear cliente y producto → emitir factura 32 → ver estado final → abrir PDF → compartir → ver en el mapa → dashboard → noticias, videos y foro → cerrar sesión.
3. Confirmar en la bitácora que cada módulo tiene llamadas.
4. Anotar los errores como issues con la etiqueta `bug`.

---

## 12. Fases y orden de trabajo

| Fase | Qué se hace | Quién | Termina cuando |
| --- | --- | --- | --- |
| **0 · Preparación** | Integrar la rama de organización, proteger ramas, agregar colaboradores, instalar plugins, crear el tema y la barra de navegación | Capitán y Georgina | Todos corren la app en su computadora |
| **1 · Base** | Ismael: registro, login y sesión (prioridad, desbloquea a todos). Los demás: modelos, servicios y pantallas con datos simulados | Cada quien su módulo | El login está integrado en `develop` |
| **2 · API real** | Todos prueban con la API y la matrícula del capitán. Emisión usa clientes y productos reales. Historial usa facturas emitidas. Cámara y extras | Todo el equipo | Los 8 módulos tienen llamadas en la bitácora |
| **3 · Entrega** | Congelar `develop`, probar el APK, icono con las caras, video, PDF, pasar a `main` y publicar el APK | Todo el equipo | APK publicado como release |

### Dependencias

- **Autenticación → todos.** Sin sesión nadie prueba contra la API real.
- **Catálogos → Emisión.** Emisión necesita los modelos y servicios de clientes y productos.
- **Emisión → Historial y Dashboard.** Necesitan facturas emitidas para mostrar datos reales.

Mientras una dependencia no esté lista, se trabaja con **datos simulados** dentro del servicio (un `of([...])` temporal), nunca bloqueado esperando.

---

## 13. Comunicación

- **Tablero:** GitHub Projects con columnas *Por hacer*, *En progreso*, *En revisión*, *Hecho* y una etiqueta por módulo. Cada tarea es un issue con responsable.
- **Avance diario (en el grupo):** tres líneas por persona: qué hice, qué haré, qué me bloquea.
- **Demo semanal:** cada quien muestra lo que integró a `develop`.
- **Dudas técnicas:** se preguntan en el grupo o en el issue, no se resuelven cambiando código de otro módulo.
- **Bloqueos:** si llevas más de un día trabado, lo dices en el grupo.

---

## 14. Entregables y defensa

| Entregable | Contenido | Responsable |
| --- | --- | --- |
| APK | Público y descargable, publicado como release de GitHub | Capitán |
| Video | Emisión, respuesta DGII, PDF, mapa y demás módulos; cada integrante aparece y explica su aporte | Todos |
| PDF del equipo | Matrícula, nombre completo y foto de cada integrante; enlaces con QR al repo, al APK y al video | Capitán |

### Defensa

El profesor puede escoger a **cualquiera** al azar para explicar la app, la organización del equipo, el aporte de cada uno y cómo se resolvieron los problemas, ejecutar la app en vivo, mostrar código o la bitácora.

- Por eso las revisiones de PR son **cruzadas**: todos conocen al menos otro módulo a fondo.
- Antes de la defensa, cada uno practica explicar un módulo que no es el suyo.

### Penalizaciones a evitar

- −6: no declararse en el foro antes de la fecha límite.
- −4: abandonar o cambiarse de grupo.

---

## 15. Lo que NO se hace

- ❌ Subir cambios directo a `main` o `develop`.
- ❌ Editar la carpeta de otro módulo sin hablar con su responsable.
- ❌ Instalar librerías por tu cuenta.
- ❌ Llamar a la API sin `CourseApiService`, o escribir la URL a mano.
- ❌ Poner tokens, claves o la matrícula en el código.
- ❌ Reintentar llamadas en bucle o emitir facturas de prueba en cantidad.
- ❌ Usar colores, fuentes o tamaños que no estén en la Guía de diseño.
- ❌ Dejar una pantalla sin estado de carga, vacío o error.
- ❌ Integrar un PR con el CI en rojo.
- ❌ Copiar código de otro módulo en vez de importarlo.
