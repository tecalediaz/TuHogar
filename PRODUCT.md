# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Personas que buscan alquilar una vivienda (departamento o casa) en CABA y GBA norte/sur: parejas, profesionales que trabajan desde casa y familias. Llegan desde el celular o la compu, comparan opciones, miran fotos, ubicación y costos mensuales (alquiler + expensas), y quieren coordinar una visita sin fricción.

## Product Purpose
Hougar es una inmobiliaria boutique de alquiler residencial. El sitio existe para que una persona encuentre rápido una propiedad que le sirva, entienda el costo real por mes y deje una consulta o pida visita. Éxito = consultas/visitas calificadas.

## Positioning
Catálogo curado y chico (no un portal masivo), acompañamiento profesional de punta a punta (visita, contrato, garantías) y búsqueda en lenguaje natural o por voz con Julia, la asistente IA de la marca.

## Operating Context
- Búsqueda: filtros por tipo, zona, precio y ambientes; orden por precio o recientes; parámetros en la URL.
- Ficha: galería + lightbox, specs, expensas, amenities, mapa aproximado (Leaflet/OSM), propiedades similares, CTA de consulta.
- Contacto: formulario (react-hook-form + zod) con propiedad de interés.
- Julia: asistente de voz con OpenAI Realtime (`/api/realtime-session`, plugin de dev en Vite) que busca, navega y completa el formulario de contacto.
- Tour 360° con Photo Sphere Viewer.
- i18n español (es-AR, principal) e inglés.

## Capabilities and Constraints
- Stack: React 19 + Vite 8 + TypeScript + Tailwind CSS 4, GSAP, react-router 7, i18next, react-helmet-async. Deploy en Vercel.
- Sólo alquiler residencial (departamentos y casas). Nada de habitaciones de hotel ni venta.
- Precios en ARS por mes; expensas aparte.
- Tema claro principal con modo oscuro opcional (toggle + preferencia del sistema).
- Es una demo comercial: datos y contacto son ficticios pero deben verse creíbles.

## Brand Commitments
- Nombre: Hougar. Logo en `/public/logo-hougar.png`: fijo, no se redibuja.
- Voz: español rioplatense (voseo), cálido, claro y profesional.
- Julia es la asistente IA de la marca y se mantiene, integrada como un plus del buscador.
- Créditos del sitio a tecalediaz.com en el footer.

## Evidence on Hand
- Catálogo demo en `src/data/properties.ts`.
- Fotografía: se reemplaza por fotos reales de Unsplash (licencia Unsplash) descargadas a `/public`.
- No hay testimonios, métricas, prensa ni clientes reales: no inventar cifras presentadas como verificadas.

## Product Principles
1. El costo real por mes y la ubicación se entienden en un vistazo.
2. La foto vende: la imagen manda, la interfaz acompaña.
3. Cada pantalla tiene un siguiente paso claro: ver, consultar, visitar.
4. La IA ayuda sin protagonizar: la búsqueda clásica siempre funciona sola.
5. Credibilidad de inmobiliaria real en cada detalle (datos, copy, estados).

## Accessibility & Inclusion
WCAG 2.2 AA: contraste, foco visible, navegación por teclado, `prefers-reduced-motion` respetado, textos alternativos en fotos.
