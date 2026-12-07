# NexoFiscal · Guía de diseño de interfaz

> Una misma línea gráfica para todos los módulos de la app.
> Esta guía es obligatoria: cada pantalla que entre a `develop` debe cumplirla.
> Versión 1 · Basada en la *Propuesta 01* del equipo (`docs/NexoFiscal_Guia_de_diseno.pdf`).

El objetivo es que NexoFiscal se perciba como **una sola aplicación**, aunque la construyan seis personas.

---

## Índice

1. [Objetivo y estilo visual](#1-objetivo-y-estilo-visual)
2. [Paleta de colores](#2-paleta-de-colores)
3. [Tipografía](#3-tipografía)
4. [Espaciado, bordes, sombras e iconos](#4-espaciado-bordes-sombras-e-iconos)
5. [Componentes](#5-componentes)
6. [Estados: carga, vacío y error](#6-estados-carga-vacío-y-error)
7. [Navegación](#7-navegación)
8. [Diseño por módulo](#8-diseño-por-módulo)
9. [Organización técnica](#9-organización-técnica)
10. [Checklist de diseño para cada PR](#10-checklist-de-diseño-para-cada-pr)

---

## 1. Objetivo y estilo visual

Interfaz **uniforme, profesional y fácil de usar**. Diseño moderno, minimalista y limpio, inspirado en aplicaciones financieras. La prioridad es que se use cómodo en un celular.

- Fondos claros, tarjetas blancas y un solo color fuerte (azul marino) para lo importante.
- Los números de dinero son lo protagonista: grandes, claros y siempre con formato `RD$`.
- Nada de gradientes, sombras fuertes ni animaciones de adorno.

**Referencia visual:** la imagen *Trads* de la propuesta (página 1 del PDF). Es solo inspiración del estilo (tarjetas, listas de facturas, detalle con total destacado). No se copia: su autor y publicación original no están confirmados.

---

## 2. Paleta de colores

Solo se usan estos 9 colores. **Nunca se escribe un color en hexadecimal dentro de un componente**: se usa la variable.

| Color | Hex | Variable | Uso |
| --- | --- | --- | --- |
| Azul marino | `#10243A` | `--ion-color-primary` / `--nf-navy` | Botones principales, encabezados, tarjeta destacada |
| Verde | `#397B61` | `--ion-color-success` / `--nf-green` | Confirmaciones, estados positivos, barras del gráfico |
| Gris claro | `#F4F6F9` | `--ion-background-color` / `--nf-bg` | Fondo de todas las pantallas |
| Blanco | `#FFFFFF` | `--nf-surface` | Tarjetas y formularios |
| Negro suave | `#182230` | `--ion-text-color` / `--nf-text` | Texto principal |
| Gris | `#64748B` | `--ion-color-medium` / `--nf-text-muted` | Texto secundario, etiquetas |
| Rojo | `#B54444` | `--ion-color-danger` / `--nf-red` | Errores, eliminar, factura rechazada |
| Naranja | `#B77926` | `--ion-color-warning` / `--nf-orange` | Advertencias, estados pendientes |
| Gris suave | `#DDE3EA` | `--nf-border` | Bordes y separadores |

### Reglas de contraste (medido con WCAG 2.1)

| Combinación | Contraste | ¿Se puede? |
| --- | --- | --- |
| Texto negro suave sobre blanco o gris claro | 16.0 / 14.8 | Sí, siempre |
| Texto blanco sobre azul marino | 15.7 | Sí, siempre |
| Texto blanco sobre verde / rojo | 5.0 / 5.4 | Sí |
| Texto gris (secundario) sobre **blanco** | 4.8 | Sí |
| Texto gris (secundario) sobre **gris claro** | 4.4 | Solo texto de 18 px o más. Lo pequeño va dentro de tarjetas blancas |
| Texto naranja sobre blanco | 3.6 | **No** para texto pequeño. Solo iconos o texto de 18 px en negrita |
| Texto blanco sobre naranja | 3.6 | **No** para botones. El naranja se usa como fondo suave de *badges* |

Regla práctica: **el color nunca es la única señal**. Un estado de error lleva color + icono + texto.

---

## 3. Tipografía

**Fuente: Inter.** Se incluye dentro de la app (no desde Google Fonts) para que funcione sin internet en el APK.

| Elemento | Tamaño | Peso | Variable |
| --- | --- | --- | --- |
| Título de pantalla | 24 px | Semibold (600) | `--nf-font-title` |
| Subtítulo / título de sección | 18 px | Semibold (600) | `--nf-font-subtitle` |
| Monto destacado (total, tarjeta de inicio) | 24 px | Semibold (600) | `--nf-font-title` |
| Texto normal | 16 px | Regular (400) | `--nf-font-body` |
| Texto secundario, etiquetas, fechas | 14 px | Regular (400) | `--nf-font-small` |

- Nada por debajo de **14 px**.
- Montos siempre con `Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' })`. Resultado: `RD$ 12,500.00`.
- Fechas con `Intl.DateTimeFormat('es-DO')`: `06/12/2026`.
- Textos en español, con mayúscula solo al inicio ("Nueva factura", no "Nueva Factura").

---

## 4. Espaciado, bordes, sombras e iconos

| Medida | Valor | Variable |
| --- | --- | --- |
| Margen de pantalla (laterales) | 16 px | `--nf-space-md` |
| Separación entre bloques / secciones | 24 px | `--nf-space-lg` |
| Separación dentro de una tarjeta | 8 px | `--nf-space-sm` |
| Radio de tarjetas, campos y botones | 12 px | `--nf-radius` |
| Altura mínima de botones y áreas táctiles | 48 px | `--nf-touch` |
| Borde | 1 px `#DDE3EA` | `--nf-border` |
| Sombra | Discreta: `0 1px 2px rgba(16, 36, 58, 0.06)` | `--nf-shadow` |

- Todo lo que se toca mide **al menos 48 × 48 px**.
- Preferir borde a sombra. Una tarjeta lleva borde **o** sombra discreta, no las dos fuertes.
- **Iconos:** Ionicons, siempre la variante `-outline` (por ejemplo `receipt-outline`, `people-outline`, `add-outline`). Tamaño 24 px. Un icono solo, sin texto, lleva `aria-label`.

---

## 5. Componentes

Se usan los componentes de Ionic con los estilos globales. No se crean variantes propias de botones ni tarjetas.

### Botones

| Tipo | Cómo se ve | Cuándo | Código |
| --- | --- | --- | --- |
| Principal | Fondo azul marino, texto blanco, ancho completo | La acción principal de la pantalla (una sola) | `<ion-button expand="block">` |
| Secundario | Borde azul marino, fondo transparente | Acciones alternativas | `<ion-button expand="block" fill="outline">` |
| De texto | Solo texto azul marino | "¿Olvidaste tu contraseña?", "Ver todo" | `<ion-button fill="clear">` |
| Destructivo | Texto o fondo rojo | Eliminar, anular | `<ion-button color="danger">` |

- Una pantalla tiene **un solo botón principal**, casi siempre abajo.
- Eliminar siempre pide confirmación (`ion-alert`).
- Mientras se envía, el botón se desactiva y muestra un `ion-spinner`.

### Tarjetas

- Fondo blanco, radio 12 px, borde gris suave, padding 16 px.
- **Tarjeta destacada:** fondo azul marino con texto blanco. Solo una por pantalla (por ejemplo, *Total facturado* en Inicio o el *Total* en el detalle de factura).

### Formularios

- Etiqueta **siempre visible** encima del campo: `<ion-input label="Correo" labelPlacement="stacked">`. No usar solo *placeholder*.
- Campos con fondo blanco, borde gris suave y radio 12 px.
- Validar antes de enviar. El error va debajo del campo, en rojo, explicando qué falta: "Escribe un RNC de 9 u 11 dígitos".
- Tipo de teclado correcto: `type="email"`, `inputmode="numeric"` para RNC, cantidades y montos.

### Listas

- Listas compactas con `ion-list` e `ion-item`, una fila por registro.
- Cada fila muestra lo más importante a la izquierda (nombre o número de factura) y el monto o estado a la derecha.
- Un buscador (`ion-searchbar`) arriba de toda lista de más de 10 elementos.

### Pestañas internas

Para secciones hermanas dentro de una pantalla (Clientes | Productos, Noticias | Videos | Foro) se usa `ion-segment`.

### Estados de factura (*badges*)

| Estado | Color | Ejemplo |
| --- | --- | --- |
| Aceptada | Verde | `<ion-badge color="success">Aceptada</ion-badge>` |
| Enviada / en proceso | Naranja suave con texto negro suave | Clase `nf-badge-warning` |
| Rechazada | Rojo | `<ion-badge color="danger">Rechazada</ion-badge>` |

---

## 6. Estados: carga, vacío y error

Ninguna pantalla se queda en blanco. Toda pantalla que llama a la API maneja estos tres estados.

| Estado | Qué se muestra | Ejemplo de texto |
| --- | --- | --- |
| Cargando | `ion-spinner` o `ion-skeleton-text` en el lugar del contenido | "Cargando facturas…" |
| Vacío | Icono outline + frase + acción | "Aún no tienes clientes." + botón **Agregar cliente** |
| Error | Mensaje en rojo + botón **Reintentar** | El texto de `error` que devuelve la API |
| Espera por límite (429) | Mensaje + botón desactivado hasta que pase `reintentar_en` | "Demasiadas solicitudes. Espera unos segundos." |

- Mensajes cortos, en español, sin códigos técnicos.
- Confirmaciones de éxito con `ion-toast` verde, de 2 a 3 segundos.

---

## 7. Navegación

La navegación es **compartida**: una barra inferior de 5 pestañas (`ion-tabs`). La mantiene el capitán; nadie la cambia por su cuenta.

| Posición | Pestaña | Icono | Ruta | Contenido |
| --- | --- | --- | --- | --- |
| 1 | Inicio | `home-outline` | `/dashboard` | Dashboard |
| 2 | Catálogos | `people-outline` | `/catalogs` | Clientes y productos |
| 3 | **Emitir** (botón central destacado, azul marino) | `add-outline` | `/billing/new` | Nueva factura |
| 4 | Facturas | `receipt-outline` | `/invoices` | Historial, detalle, PDF, mapa |
| 5 | Más | `menu-outline` | `/more` | Comunidad (noticias, videos, foro), perfil y configuración |

- Encabezado de cada pantalla: `ion-header` con el título de la pantalla en azul marino y botón de volver cuando aplique.
- Las pantallas de detalle (detalle de factura, editar cliente) se abren encima de la pestaña, sin barra inferior.

---

## 8. Diseño por módulo

Los bocetos del PDF (páginas 3 a 5) son **referencia**, con datos ilustrativos. Cada responsable organiza su módulo como quiera, siempre que respete esta guía.

| Responsable | Módulo | Lineamientos de diseño |
| --- | --- | --- |
| Georgina | Dashboard (Inicio) | Indicadores fáciles de identificar: *Total facturado* en tarjeta destacada azul marino, *ITBIS* y *Facturas emitidas* en tarjetas blancas. Gráfico diario sencillo de barras verdes. Información ordenada por importancia. |
| Ismael | Autenticación y perfil | Formularios sencillos y ordenados con etiquetas visibles. Botón principal *Iniciar sesión* abajo. Enlace de texto para recuperar acceso. Perfil dividido por secciones (datos, foto, seguridad). Recuperación y cambio de contraseña. |
| Evelyn | Clientes y productos | Buscador arriba, `ion-segment` Clientes / Productos, listas compactas. Acciones agregar, editar y eliminar fáciles de identificar (botón principal *Agregar*, deslizar o menú para editar/eliminar). Formularios iguales para cliente y producto. |
| Elnni | Emisión de facturas | Proceso por pasos: 1) Comprobante y cliente, 2) Productos y cantidades, 3) ITBIS y total. Indicador del paso actual. Impuestos y total claramente visibles antes de confirmar. Botón principal *Revisar factura* y luego *Emitir*. |
| Geremy | Historial de facturas | Lista con número de comprobante, fecha, monto y estado (*badge*). Buscador y filtro por estado. Acceso al detalle, PDF, mapa y evidencias. En el detalle, el total va en tarjeta destacada. |
| Franel | Noticias, videos y comunidad | Tres pestañas internas con `ion-segment`. Noticias en tarjetas con imagen y título. Videos con miniatura y botón de reproducir. Foro con preguntas y respuestas ordenadas; botón principal *Nueva pregunta*. |

---

## 9. Organización técnica

| Archivo | Uso | Quién lo cambia |
| --- | --- | --- |
| `src/theme/variables.scss` | Colores, tipografía y variables del tema (esta guía en código) | Capitán, por PR |
| `src/global.scss` | Estilos generales y clases compartidas (`nf-card`, `nf-badge-warning`…) | Capitán, por PR |
| `src/app/shared/views/` | Componentes compartidos: encabezado, navegación, estados de carga/vacío/error | Por PR con aviso al grupo |
| `*.page.scss` de cada vista | Solo ajustes particulares del módulo, usando variables | Cada responsable |

> Hoy el repo tiene `src/global.css`. Al crear el tema se renombra a `src/global.scss` y se actualiza `angular.json`. Angular compila SCSS sin instalar nada más.

### Variables del tema (`src/theme/variables.scss`)

```scss
:root {
  /* Paleta NexoFiscal */
  --nf-navy: #10243a;
  --nf-green: #397b61;
  --nf-bg: #f4f6f9;
  --nf-surface: #ffffff;
  --nf-text: #182230;
  --nf-text-muted: #64748b;
  --nf-red: #b54444;
  --nf-orange: #b77926;
  --nf-border: #dde3ea;

  /* Tipografía */
  --ion-font-family: 'Inter', system-ui, sans-serif;
  --nf-font-title: 24px;
  --nf-font-subtitle: 18px;
  --nf-font-body: 16px;
  --nf-font-small: 14px;

  /* Medidas */
  --nf-space-sm: 8px;
  --nf-space-md: 16px;
  --nf-space-lg: 24px;
  --nf-radius: 12px;
  --nf-touch: 48px;
  --nf-shadow: 0 1px 2px rgba(16, 36, 58, 0.06);

  /* Fondo y texto de Ionic */
  --ion-background-color: var(--nf-bg);
  --ion-text-color: var(--nf-text);

  /* Colores de Ionic */
  --ion-color-primary: #10243a;
  --ion-color-primary-rgb: 16, 36, 58;
  --ion-color-primary-contrast: #ffffff;
  --ion-color-primary-contrast-rgb: 255, 255, 255;
  --ion-color-primary-shade: #0e2033;
  --ion-color-primary-tint: #283a4e;

  --ion-color-success: #397b61;
  --ion-color-success-rgb: 57, 123, 97;
  --ion-color-success-contrast: #ffffff;
  --ion-color-success-contrast-rgb: 255, 255, 255;
  --ion-color-success-shade: #326c55;
  --ion-color-success-tint: #4d8871;

  --ion-color-warning: #b77926;
  --ion-color-warning-rgb: 183, 121, 38;
  --ion-color-warning-contrast: #ffffff;
  --ion-color-warning-contrast-rgb: 255, 255, 255;
  --ion-color-warning-shade: #a16a21;
  --ion-color-warning-tint: #be863c;

  --ion-color-danger: #b54444;
  --ion-color-danger-rgb: 181, 68, 68;
  --ion-color-danger-contrast: #ffffff;
  --ion-color-danger-contrast-rgb: 255, 255, 255;
  --ion-color-danger-shade: #9f3c3c;
  --ion-color-danger-tint: #bc5757;

  --ion-color-medium: #64748b;
  --ion-color-medium-rgb: 100, 116, 139;
  --ion-color-medium-contrast: #ffffff;
  --ion-color-medium-contrast-rgb: 255, 255, 255;
  --ion-color-medium-shade: #58667a;
  --ion-color-medium-tint: #748297;

  --ion-color-dark: #182230;
  --ion-color-dark-rgb: 24, 34, 48;
  --ion-color-dark-contrast: #ffffff;
  --ion-color-dark-contrast-rgb: 255, 255, 255;
  --ion-color-dark-shade: #151e2a;
  --ion-color-dark-tint: #2f3845;
}
```

### Uso en una vista

```scss
/* clientes.page.scss: bien */
.resumen {
  padding: var(--nf-space-md);
  border: 1px solid var(--nf-border);
  border-radius: var(--nf-radius);
  background: var(--nf-surface);
}

/* mal: colores y medidas sueltas */
.resumen { padding: 15px; border: 1px solid #ccc; color: #333; }
```

---

## 10. Checklist de diseño para cada PR

Copia esta lista en la descripción de tu pull request y márcala.

- [ ] Uso solo variables del tema; no hay colores en hexadecimal ni tamaños sueltos en mi código.
- [ ] Textos de 14 px o más, con fuente Inter y títulos en semibold.
- [ ] Márgenes de 16 px y separación de 24 px entre secciones.
- [ ] Botones y áreas táctiles de 48 px de alto como mínimo; un solo botón principal por pantalla.
- [ ] Iconos Ionicons *outline*.
- [ ] Formularios con etiqueta visible y validación con mensaje claro.
- [ ] La pantalla muestra carga, vacío y error.
- [ ] Montos con formato `RD$` y fechas en formato dominicano.
- [ ] Sin gradientes, sin sombras fuertes, sin animaciones de adorno.
- [ ] Probé la pantalla en tamaño de celular (360 px de ancho) y en el APK.
- [ ] Adjunto captura de la pantalla en el PR.
