export type PropertyType = 'departamento' | 'casa' | 'hotel' | 'cabana'

export const PROPERTY_TYPES = ['departamento', 'casa', 'hotel', 'cabana'] as const satisfies readonly PropertyType[]

export interface Property {
  id: string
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
  images: string[]
  description: string
  amenities: string[]
  featured: boolean
  coords: [number, number]
  publishedAt: string
}
