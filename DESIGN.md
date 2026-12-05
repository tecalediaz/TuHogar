---
name: Hougar
description: Alquiler residencial boutique en Buenos Aires, montado como un piso de baldosas calcáreas.
colors:
  marca: "#d4a017"
  marca-deep: "#b8860b"
  marca-soft: "#f5ebcc"
  marca-ink: "#7a5a0c"
  on-marca: "#1f2a2a"
  terracota: "#a9502f"
  terracota-deep: "#853c21"
  salvia: "#5e7a5c"
  salvia-soft: "#dfe6dc"
  ground: "#e7e3db"
  tile: "#f4f1eb"
  sunk: "#dcd7cd"
  joint: "#c9c2b5"
  ink: "#1f2a2a"
  ink-2: "#46504e"
  ink-3: "#58615e"
  grafito: "#1f2a2a"
  grafito-2: "#2b3837"
  on-dark: "#f1ece3"
  on-dark-2: "#b9c0bb"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.6vw, 3.4rem)"
    fontWeight: 760
    lineHeight: 0.98
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 600
    lineHeight: 1.375
    fontVariation: "'wdth' 104"
  price:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontFeature: "'tnum', 'lnum'"
    fontVariation: "'wdth' 96"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 400
    lineHeight: 1.625
  plate:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 600
    letterSpacing: "0.04em"
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 82"
rounded:
  none: "0px"
spacing:
  joint: "3px"
  gutter-sm: "8px"
  gutter: "12px"
  cell-sm: "16px"
  cell: "20px"
  cell-lg: "28px"
  section: "80px"
  section-lg: "112px"
components:
  button-primary:
    backgroundColor: "{colors.marca}"
    textColor: "{colors.on-marca}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.marca-deep}"
    textColor: "{colors.on-marca}"
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.ink-2}"
  button-outline:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-light:
    backgroundColor: "{colors.on-dark}"
    textColor: "{colors.grafito}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  property-card:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.cell}"
  availability-now:
    backgroundColor: "{colors.salvia}"
    textColor: "#ffffff"
    typography: "{typography.plate}"
    padding: "6px 10px"
  availability-later:
    backgroundColor: "{colors.grafito}"
    textColor: "{colors.on-dark}"
    typography: "{typography.plate}"
    padding: "6px 10px"
  search-field:
    backgroundColor: "{colors.grafito-2}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.none}"
    padding: "12px 16px 10px"
  julia-chip:
    backgroundColor: "{colors.marca}"
    textColor: "{colors.on-marca}"
    typography: "{typography.plate}"
    padding: "4px 8px"
---

# Design System: Hougar

## Overview

**Creative North Star: "Mosaico calcáreo"**

Hougar se arma como el piso de un PH porteño: cada superficie es una baldosa colocada en un paño, separada de sus vecinas por juntas de cemento de 3px. Fotos, bloques de texto, buscador y CTAs son celdas del mismo paño; no hay tarjetas flotando sobre un fondo, hay baldosas asentadas en una grilla. Las baldosas decorativas son SVG propios (rosetón, estrella, damero, pétalo, ola, cruz) que forman dibujos mayores al repetirse rotados.

El dorado `marca` es el color principal de la marca (requisito del cliente) y ocupa campos enteros: la celda del titular del hero, el CTA de cierre, el botón primario. Grafito aporta los campos oscuros (buscador, zonas, footer); terracota y salvia sólo viven dentro de los patrones de baldosa y en estados. Todo es recto: no hay radios en ningún lugar.

La fotografía real manda y la interfaz acompaña. La tipografía es una sola familia variable (Archivo) que cambia de ancho según el rol: ancha y pesada en titulares, angosta y tabular en rótulos y cifras de catálogo.

**Key Characteristics:**
- Paños con juntas de 3px color `joint` entre todas las celdas.
- Dorado `marca` como campo principal, siempre con texto `on-marca`.
- Ángulos rectos en todo (0px).
- Archivo variable: ancho 118% en display, 82% en placas.
- Numeración de catálogo "N.º 007" y rótulos tipo placa.
- Tema claro principal; oscuro opcional.

## Colors

Un piso de cal tibia con un dorado protagonista, grafito para los campos de peso y dos colores de pigmento (terracota, salvia) reservados al dibujo de las baldosas.

### Primary
- **Dorado Hougar** (`marca`): color principal de la marca. Campos de hero y cierre, botón primario, chip "Julia", subrayado de la navegación activa, marcador activo del mapa, selección de texto, favorito guardado. Hover: **Dorado Viejo** (`marca-deep`).
- **Dorado Tinta** (`marca-ink`): el dorado cuando tiene que ser texto, ícono o foco sobre fondos claros (`ground`, `tile`, `sunk`); pasa AA. También es el color del anillo de foco y del caret.
- **Tinta sobre Dorado** (`on-marca`): único color de texto permitido sobre `marca`.
- **Dorado Lavado** (`marca-soft`): celda destacada dentro de un paño claro (último paso del proceso).

### Secondary
- **Terracota** (`terracota`, `terracota-deep`): tercer color de los patrones de baldosa (paletas `marca`, `terracota`, `marca-field`).
- **Salvia** (`salvia`, `salvia-soft`): patrones de baldosa y la etiqueta "Disponible ya".

### Neutral
- **Gris Cal** (`ground`): fondo de página; también la junta interna de las tarjetas (`border-t-[3px] border-ground`).
- **Cara de Baldosa** (`tile`): superficie de celdas, tarjetas, paneles.
- **Hundido** (`sunk`): placeholders de imagen, hover de filas, celdas vacías.
- **Junta de Cemento** (`joint`): juntas de paños, bordes de 3px, thumb del scrollbar.
- **Tinta** (`ink`), **Tinta 2** (`ink-2`), **Tinta 3** (`ink-3`): texto principal, secundario y terciario. `ink-3` está elegido para superar 4.5:1 sobre `ground`.
- **Grafito** (`grafito`, `grafito-2`): campos siempre oscuros (buscador, banda de zonas, footer, menú móvil, etiqueta "Disponible desde"); `grafito-2` es la celda/hover dentro de ellos.
- **Sobre Oscuro** (`on-dark`, `on-dark-2`): texto sobre grafito.

En `.dark` los mismos nombres se redefinen (ground `#121817`, tile `#1a2221`, ink `#efe9df`, marca `#dcaa26`, marca-ink `#e3b53f`, etc.); los componentes nunca usan hex directos, sólo los tokens.

### Named Rules
**The Gold Field Rule.** El dorado es campo, no acento tímido: ocupa celdas enteras. Todo texto o ícono sobre `marca` usa `on-marca`, sin excepción.

**The Gold Ink Rule.** Sobre fondos claros, el dorado como texto o ícono es siempre `marca-ink`, nunca `marca`. Sobre grafito, `marca` puro sí puede ser texto (rótulos del footer, "Julia" en el header).

**The Pigment Rule.** Terracota y salvia son pigmentos de baldosa y de estado; no se usan como fondo de secciones ni como color de botones.

## Typography

**Display Font:** Archivo variable (wdth 62–125, wght 100–900, servida localmente), con ui-sans-serif / system-ui.
**Body Font:** Archivo.
**Label Font:** Archivo angosto (utilidad `plate`).

**Character:** Una sola familia que actúa de placa de catálogo: ancha y compacta para anunciar, angosta y tabular para numerar.

### Hierarchy
- **Display** (760, wdth 118%, lh 0.98, -0.03em, `text-wrap: balance`): titulares de hero (`clamp(2.3rem,3.1vw,3.6rem)`), secciones (`clamp(2rem,3.6vw,3.4rem)`), cierre (`clamp(2.2rem,4.4vw,4.2rem)`) y h1 de páginas (`clamp(2.2rem,4.6vw,4rem)`).
- **Headline** (700, wdth 108–112%, 1.25–1.35rem): títulos de pasos, tipos de propiedad, zonas.
- **Title** (600, wdth 104%, 1.12rem, leading-snug): título de la ficha en tarjetas.
- **Price** (700, wdth 96%, 1.35rem, lh 1, tabular): total mensual.
- **Body / Lead** (400, 1rem / 1.05rem, leading-relaxed): leads con máximo 52–58ch; `text-wrap: pretty` en párrafos.
- **Plate** (600, wdth 82%, 0.7rem, +0.04em, mayúsculas, tabular): números de catálogo, rótulos de campos, etiquetas de disponibilidad, breadcrumbs.

### Named Rules
**The Plate Floor Rule.** Ningún rótulo `plate` baja de 0.7rem.

**The Tabular Figures Rule.** Toda cifra (precio, m², ambientes, teléfono, conteos) usa `nums` o `plate` para dígitos tabulares.

## Layout

- **Contenedor:** contenido a `max-w-[1680px]`; header y footer a `90rem`. Margen exterior mínimo de 8px (12px desde `sm`), así los paños llegan casi al borde.
- **Paño (`.pano`):** grilla con `gap: 3px`, fondo `joint` y borde de 3px `joint`. Toda composición de celdas (hero, tipos, proceso, galería, resultados, CTA) es un paño. Los paños consecutivos se unen sacando el borde superior (`border-t-0`).
- **Hero:** paño de 6 columnas en `lg` con alto `100svh − header`, entre 640 y 880px; columnas apiladas de a 2 en mobile.
- **Ritmo:** secciones con 80px de padding vertical (112px desde `md`); celdas con 16–28px de padding interno; `SectionHead` con titular a la izquierda y link a la derecha alineado a la base.
- **Grillas de tarjetas:** 1 → 2 (`sm`) → 3 (`lg`) → 4 (`2xl`) columnas. Zonas: 2 → 3 → 6.
- **Breakpoints:** los de Tailwind (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). Navegación completa desde `lg`.

### Named Rules
**The Joint Rule.** Las celdas se separan con juntas de 3px color `joint`, nunca con espacio en blanco ni con sombras. Dentro de una tarjeta, la división interna es una junta de 3px color `ground`.

## Elevation & Depth

El sistema es plano: la profundidad la da la junta, no la sombra. Hay una única sombra, `shadow-lift`, que aparece como respuesta: hover de tarjetas, desplegable de resultados de Julia, marcadores del mapa y el botón de galería. El header suma una sombra mínima sólo al scrollear.

### Shadow Vocabulary
- **Lift** (`0 18px 40px -24px rgb(31 42 42 / 0.45), 0 2px 6px -2px rgb(31 42 42 / 0.12)`): hover de tarjeta y capas que se superponen al paño.

### Named Rules
**The Flat Floor Rule.** En reposo, nada flota. Las baldosas están asentadas; sólo se levantan al interactuar o cuando son una capa encima del piso.

## Shapes

Ángulos rectos absolutos: radio 0 en botones, campos, tarjetas, etiquetas, chips, fotos, marcadores y controles de Leaflet. Las formas curvas viven únicamente dentro del dibujo de las baldosas SVG (cuartos de círculo, pétalos, olas). Las baldosas se usan de a una (esquina de tarjeta 44px, ícono de zona 56px), en cuartetos rotados 0/90/270/180 (`TileQuad`, rosetón del hero, preloader) o en hilera (`TileFrieze`, guarda del footer). Cada zona y cada tipo de propiedad tiene una baldosa fija (`src/lib/zoneTiles.ts`).

## Components

### Buttons
Rectos como placas, nunca píldoras.
- **Shape:** 0px; alto mínimo 44px (52px en `lg`), padding horizontal 20px (28px en `lg`), 0.95rem semibold, wdth 104%.
- **Primary:** `marca` con `on-marca`; hover `marca-deep`. Es "Agendar visita" y "Buscar".
- **Secondary:** `ink` con texto `ground`; hover `ink-2`. Sobre campos dorados.
- **Outline:** borde 2px `ink`, se rellena de tinta en hover; sobre dorado se usa con `on-marca`.
- **Light:** `on-dark` con `grafito`, para campos oscuros.
- **Ghost:** texto `ink` con subrayado en hover.
- **States:** `active` baja 1px; foco con contorno 2px `marca-ink`; disabled al 50%.

### Text Links con flecha
Link de sección: semibold con borde inferior de 2px (3px sobre dorado) y flecha que se corre 4px en hover; hover a `marca` / `marca-ink` en claro.

### Property Card
- Celda `tile` sin radio, foto 4:3 arriba sobre `sunk`, baldosa de la zona de 44px en la esquina superior izquierda y botón de favorito de 44px en la derecha, ambos con juntas de 3px.
- Cuerpo: placa "N.º 007 · Tipo · Zona", título, specs tabulares y, separado por junta `ground`, el bloque de precio: placa "Total por mes", total mensual (alquiler + expensas) en Price y el desglose debajo en `ink-3`.
- Hover: sombra `lift`, foto escala 1.04, la baldosa gira 90°. Foco: contorno 3px `marca-ink` en toda la tarjeta. Destacada: contorno 3px `marca`.

### Availability Tag
Placa en la esquina inferior de la foto. "Disponible ya": `salvia` con texto blanco (grafito en oscuro) y punto del color del texto. "Desde [fecha]": `grafito` con `on-dark` y punto `marca`.

### Hero Search (placa del buscador)
Campo `grafito` dentro del paño del hero. Filtros zona/tipo/presupuesto como celdas `grafito-2` con rótulo `plate` y select sin borde, unidos por juntas de 3px, más el botón "Buscar" dorado. Debajo, la línea de Julia: chip `plate` dorado "Julia", input de lenguaje natural y botón de micrófono. Los resultados caen como capa `tile` con borde `joint` de 3px y sombra `lift`; los filtros entendidos aparecen como placas `sunk`.

### Navigation
Header fijo de 64px sobre `ground` al 92% con blur; junta inferior de 3px que aparece al scrollear. Links 0.94rem medium en `ink-2`; el activo pasa a `ink` con una barra dorada de 3px que se extiende desde el centro. Logo raster original a la izquierda. Menú móvil: campo `grafito` a pantalla completa con links grandes (1.6rem, wdth 115%) numerados en placa.

### Footer
Campo `grafito` coronado por una guarda de rosetones (`TileFrieze`, paleta `grafito-field`); rótulos de columna en `plate` dorado; links `on-dark-2` que pasan a `on-dark`.

### Map Marker
Placa recta `tile` con borde 2px `ink`, cifra angosta tabular de 0.72rem y pico a 45°; activa en `marca` con `on-marca`. Los tiles de OSM se desaturan (y se invierten en oscuro) para que el dorado sea lo único con color.

### Inputs / Fields
Campo recto `tile` con borde 1px `joint`, alto mínimo 44px; foco con borde `ink`.

### Motion
- **Easing:** `--ease-settle` (`cubic-bezier(0.16, 1, 0.3, 1)`) para todo movimiento con intención.
- **Asentar (`settle`, 0.9s):** la baldosa cae 10px y gira -3° hasta su lugar. Las celdas del hero se asientan escalonadas 90ms; el preloader (primera visita de la sesión) asienta cuatro baldosas que forman el rosetón.
- **Girar:** en hover, las baldosas de tarjetas, zonas y tipos rotan 90° (700ms).
- **Fotos:** escala 1.03–1.05 en hover (900ms).
- `prefers-reduced-motion` reduce animaciones y transiciones a 0.01ms; el preloader se acorta a 150ms.

## Do's and Don'ts

### Do:
- **Do** componer en paños: celdas unidas por juntas de 3px `joint`.
- **Do** usar `marca` como campo principal, con `on-marca` para cualquier texto encima.
- **Do** usar `marca-ink` cuando el dorado es texto, ícono o foco sobre fondos claros.
- **Do** mostrar como cifra principal el total mensual (alquiler + expensas), con el desglose como dato secundario.
- **Do** usar fotografía real de las propiedades; la imagen manda.
- **Do** usar el logo raster original (`/logo-hougar.png`) tal cual.
- **Do** asignar baldosas desde `zoneTile` / `TYPE_TILES` para que cada zona y tipo conserve su dibujo.
- **Do** mantener foco visible de 2px `marca-ink` y respetar `prefers-reduced-motion`.
- **Do** diseñar primero en tema claro y verificar después el oscuro con los mismos tokens.

### Don't:
- **Don't** usar radios: ni píldoras ni esquinas redondeadas en ningún componente.
- **Don't** poner texto blanco o `ink-2` sobre `marca`.
- **Don't** usar `marca` como color de texto sobre `ground`, `tile` o `sunk`.
- **Don't** bajar rótulos `plate` de 0.7rem.
- **Don't** redibujar, vectorizar ni recolorear el logo.
- **Don't** usar renders, ilustraciones 3D ni fotos con aspecto de stock genérico.
- **Don't** separar celdas con espacio vacío o sombras en lugar de juntas.
- **Don't** escribir hex directos en componentes; usar los tokens para que el modo oscuro funcione.
- **Don't** usar terracota o salvia como fondo de sección o color de botón.
