/** Zonas demo para filtros (orden alfabético en UI) */
export const zones = [
  'Belgrano',
  'La Plata',
  'Nordelta',
  'Nuñez',
  'Palermo',
  'Pilar',
  'Recoleta',
  'San Isidro',
  'Vicente López',
] as const

export type Zone = (typeof zones)[number]
