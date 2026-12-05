/**
 * Configuración central de marca. Reemplazá nombre y contacto acá.
 * Paleta y tipografía: tokens en `src/styles/globals.css` (mundo "mosaico calcáreo").
 */
export const brand = {
  name: 'Hougar',
  tagline: 'Alquileres curados en Buenos Aires',
  legalName: 'Hougar',
  phoneDisplay: '+54 11 4000-0000',
  email: 'hola@hougar.com.ar',
  address: 'Av. Santa Fe 1860, CABA',
  hours: 'Lun a Vie 9:00–19:00 · Sáb 10:00–14:00',
  founded: 2014,
  credits: {
    url: 'https://tecalediaz.com',
    label: 'tecalediaz.com',
    experienceYears: 5,
  },
  /** Rango demo para filtros (ARS/mes) */
  priceRange: { min: 400_000, max: 3_000_000 },
  assets: {
    logo: '/logo-hougar.png',
    favicon: '/favicon-hougar.png',
  },
} as const
