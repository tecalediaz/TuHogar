export type PropertyType = 'departamento' | 'ph' | 'casa'

export const PROPERTY_TYPES = ['departamento', 'ph', 'casa'] as const satisfies readonly PropertyType[]

/** Anotación sobre la foto de portada. x/y en fracción (0–1) de la imagen original. */
export interface PhotoNote {
  x: number
  y: number
  es: string
  en: string
}

export interface Property {
  id: string
  /** Número de catálogo visible (N.º 001). */
  ref: number
  slug: string
  title: string
  type: PropertyType
  zone: string
  price: number
  currency: 'ARS'
  /** Ambientes totales (living + dormitorios, etc.) */
  rooms: number
  bedrooms: number
  bathrooms: number
  sqm: number
  parking: boolean
  pets: boolean
  /** Expensas mensuales en ARS, null si no aplica */
  expenses: number | null
  /** ISO de disponibilidad; null = inmediata */
  availableFrom: string | null
  images: string[]
  description: string
  amenities: string[]
  featured: boolean
  coords: [number, number]
  publishedAt: string
  notes?: PhotoNote[]
}
