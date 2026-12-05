import type { TilePalette, TilePattern } from '../components/tiles/Tile'
import type { PropertyType } from '../types/property'

/** Cada barrio tiene su baldosa: patrón + paleta. */
const ZONE_TILES: Record<string, { pattern: TilePattern; palette: TilePalette }> = {
  Palermo: { pattern: 'roseton', palette: 'marca' },
  Recoleta: { pattern: 'estrella', palette: 'grafito' },
  'San Telmo': { pattern: 'petalo', palette: 'marca' },
  Belgrano: { pattern: 'cruz', palette: 'salvia' },
  Núñez: { pattern: 'damero', palette: 'terracota' },
  'Villa Crespo': { pattern: 'ola', palette: 'salvia' },
  Colegiales: { pattern: 'estrella', palette: 'terracota' },
  Caballito: { pattern: 'roseton', palette: 'grafito' },
  'Vicente López': { pattern: 'petalo', palette: 'salvia' },
  'San Isidro': { pattern: 'cruz', palette: 'marca' },
  Nordelta: { pattern: 'ola', palette: 'grafito' },
  Pilar: { pattern: 'damero', palette: 'salvia' },
}

export function zoneTile(zone: string): { pattern: TilePattern; palette: TilePalette } {
  return ZONE_TILES[zone] ?? { pattern: 'roseton', palette: 'marca' }
}

export const TYPE_TILES: Record<PropertyType, { pattern: TilePattern; palette: TilePalette }> = {
  departamento: { pattern: 'estrella', palette: 'grafito' },
  ph: { pattern: 'petalo', palette: 'marca' },
  casa: { pattern: 'roseton', palette: 'salvia' },
}

/** N.º 007 */
export function catalogNumber(ref: number): string {
  return String(ref).padStart(3, '0')
}
