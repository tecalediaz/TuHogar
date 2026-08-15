/**
 * Configuración central de marca. Reemplazá nombre, contacto y colores acá.
 * Paleta (tokens en `src/styles/globals.css`):
 * - chocolate #3C2F2F · carbon #1C1C1C · gold #D4A017
 * - sand #EDE4D5 · cream #FAF6F0 · muted #8C6F5E
 * Modo oscuro: tokens semánticos en `globals.css` (clase `.dark` en `<html>`).
 */
export const brand = {
  name: 'Hougar',
  tagline: 'Alquileres con calidez y respaldo profesional',
  legalName: 'Hougar',
  phoneDisplay: '+54 11 4000-0000',
  email: 'hola@hougar.com.ar',
  address: 'Av. Santa Fe 1860, CABA',
  hours: 'Lun a Vie 9:00–19:00 · Sáb 10:00–14:00',
  credits: {
    url: 'https://tecalediaz.com',
    label: 'tecalediaz.com',
    experienceYears: 5,
  },
  /** Rango demo para filtros (ARS/mes) */
  priceRange: { min: 300_000, max: 2_500_000 },
  assets: {
    logo: '/logo-hougar.png',
    favicon: '/favicon-hougar.png',
  },
} as const
