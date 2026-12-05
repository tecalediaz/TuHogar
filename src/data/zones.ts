/** Barrios y localidades donde Hougar tiene propiedades (orden alfabético en UI). */
export const zones = [
  'Belgrano',
  'Caballito',
  'Colegiales',
  'Nordelta',
  'Núñez',
  'Palermo',
  'Pilar',
  'Recoleta',
  'San Isidro',
  'San Telmo',
  'Vicente López',
  'Villa Crespo',
] as const

export type Zone = (typeof zones)[number]

/** CABA vs. GBA, para agrupar en filtros y footer. */
export const zoneRegion: Record<Zone, 'CABA' | 'GBA Norte'> = {
  Belgrano: 'CABA',
  Caballito: 'CABA',
  Colegiales: 'CABA',
  Nordelta: 'GBA Norte',
  Núñez: 'CABA',
  Palermo: 'CABA',
  Pilar: 'GBA Norte',
  Recoleta: 'CABA',
  'San Isidro': 'GBA Norte',
  'San Telmo': 'CABA',
  'Vicente López': 'GBA Norte',
  'Villa Crespo': 'CABA',
}
