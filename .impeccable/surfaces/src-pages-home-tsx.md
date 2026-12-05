---
version: 1
slug: "src-pages-home-tsx"
primary_target: "src/pages/Home.tsx"
related_targets: ["src/pages/Properties.tsx","src/pages/PropertyDetail.tsx","src/pages/Contact.tsx"]
---

# Surface brief: Hougar sitio público (home, catálogo, ficha, contacto)

Scope: todo el sitio público. Visitor mode: Persuade (home) con Operate en catálogo/ficha/contacto.
Audiencia: gente que busca alquilar depto, PH o casa en CABA/GBA; acción = buscar → ver ficha → consultar/pedir visita.
Proof/content: catálogo curado de 12 propiedades demo (fotos Unsplash), Julia (voz IA), tour 360°, costo mensual real.
Constraints: tema claro principal + oscuro opcional; Julia se mantiene; es-AR + en.

## Direction contract

THESIS: Cada hogar es una baldosa numerada de un catálogo de mosaicos porteño; la grilla del piso es la grilla del sitio. Rechaza el portal genérico (foto + buscador flotante + fila de cards iguales) y el "lujo" negro-dorado anterior.

OWN-WORLD: Piso de baldosa calcárea: fondo gris cal (#E7E3DB) con juntas de cemento finas (2–3px) que separan celdas; campos bordó (#7A2E26) y grafito (#1F2A2A) que ocupan regiones enteras; ocre (#C8902E) y salvia (#5E7A5C) como colores de patrón. Patrones SVG geométricos de autor (rosetón, estrella, damero, pétalo) por barrio. Tipografía Archivo variable: display ancho (wdth 112–125, peso 700–800) y texto normal; cifras tabulares. Esquinas rectas, nada de píldoras ni vidrio. Placas numeradas "N.º 001".

STORY: El visitante entiende en un vistazo que Hougar alquila hogares curados en Buenos Aires con costo mensual claro; cree porque ve fotos reales, cifras ordenadas y un proceso explicado; busca por zona/tipo/presupuesto o se lo pide a Julia, abre una ficha y pide visita.

FIRST VIEWPORT: Un paño de baldosas de 6×3 celdas a lo ancho. Celdas 1–2×1–2: placa bordó con el titular grande. Celdas 3–6×1–2: foto principal de una propiedad real con anotaciones y su placa N.º. Fila 3, celdas 1–4: placa grafito con el buscador funcional (zona, tipo, presupuesto, Buscar) y la línea de Julia con mic; celdas 5–6: baldosas de patrón y cantidad real de hogares disponibles. Acción primaria: botón Buscar dentro de la placa.

FORM: Mosaico calcáreo (dirección asignada, candidato 4 de la lista propia). seed:36a2bfbf69908f85. Signature interaction: "colocación" — las baldosas se asientan con un giro de 90° y leve caída al entrar y al hover de las fichas; el preloader arma un rosetón con 4 cuartos de baldosa. Raises: cifras tabulares estrictas (de ikeda-datamatics); fotos anotadas que nombran lo que se ve (de pop-culture-shelf-gothic-lolita-mook).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
- Datos de contacto y oficina son ficticios (demo).
