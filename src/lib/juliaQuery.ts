import { filterProperties, properties, type PropertyFilters } from '../data/properties'
import { zones } from '../data/zones'
import type { Property } from '../types/property'

export type JuliaQuery = {
  filters: PropertyFilters
  pets: boolean
  parking: boolean
  /** Palabras que Julia entendió, para mostrarlas como fichas. */
  understood: string[]
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

const NUMBER_WORDS: Record<string, number> = { un: 1, uno: 1, mono: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 }

/** "900 mil", "1,2 millones", "900k", "1.200.000" → número en ARS. */
function parseAmount(raw: string, unit?: string): number | null {
  const n = Number(raw.replace(/\./g, '').replace(',', '.'))
  if (!Number.isFinite(n) || n <= 0) return null
  if (unit && /^(millon|millones|m|palo|palos)$/.test(unit)) return Math.round(n * 1_000_000)
  if (unit && /^(mil|k)$/.test(unit)) return Math.round(n * 1_000)
  if (n < 10) return Math.round(n * 1_000_000)
  if (n < 10_000) return Math.round(n * 1_000)
  return Math.round(n)
}

/** Interpreta una frase libre ("2 ambientes en Palermo hasta 1,2 millones con mascota"). */
export function parseJuliaQuery(input: string): JuliaQuery {
  const text = normalize(input)
  const filters: PropertyFilters = {}
  const understood: string[] = []

  if (/\b(ph|p\.h\.?|propiedad horizontal)\b/.test(text)) {
    filters.tipo = 'ph'
    understood.push('PH')
  } else if (/\b(casa|casas|house|houses|quinta)\b/.test(text)) {
    filters.tipo = 'casa'
    understood.push('casa')
  } else if (/\b(departamento|departamentos|depto|deptos|dpto|apartamento|apartment|flat|loft|monoambiente)\b/.test(text)) {
    filters.tipo = 'departamento'
    understood.push('departamento')
  }

  for (const zone of zones) {
    if (text.includes(normalize(zone))) {
      filters.zona = zone
      understood.push(zone)
      break
    }
  }

  if (/\bmonoambiente|\bstudio\b/.test(text)) {
    filters.ambientes = '1'
  } else {
    const rooms = text.match(/\b(\d|un|uno|dos|tres|cuatro|cinco)\s*(amb|ambientes?|rooms?)\b/)
    if (rooms) {
      const n = NUMBER_WORDS[rooms[1]] ?? Number(rooms[1])
      filters.ambientes = n >= 4 ? '4' : (String(n) as '1' | '2' | '3')
    }
  }
  if (filters.ambientes) understood.push(`${filters.ambientes}${filters.ambientes === '4' ? '+' : ''} amb.`)

  const budget = text.match(
    /\b(?:hasta|maximo|max|menos de|no mas de|tope|under|up to|budget)\s*\$?\s*([\d.,]+)\s*(millones|millon|mil|k|m|palos?)?/,
  )
  if (budget) {
    const amount = parseAmount(budget[1], budget[2])
    if (amount) {
      filters.precioMax = amount
      understood.push(`≤ $${new Intl.NumberFormat('es-AR').format(amount)}`)
    }
  }

  const pets = /\b(mascota|mascotas|perro|perros|gato|gatos|pet|pets|dog|cat)\b/.test(text)
  const parking = /\b(cochera|garage|garaje|estacionamiento|parking)\b/.test(text)
  if (pets) understood.push('mascotas')
  if (parking) understood.push('cochera')

  return { filters, pets, parking, understood }
}

export function runJuliaQuery(query: JuliaQuery, list: Property[] = properties): Property[] {
  return filterProperties(list, query.filters).filter(
    (p) => (!query.pets || p.pets) && (!query.parking || p.parking),
  )
}

/** Búsqueda de texto plano como respaldo cuando la frase no tiene filtros reconocibles. */
export function textMatches(input: string, list: Property[] = properties): Property[] {
  const tokens = normalize(input).split(/\s+/).filter((t) => t.length > 2)
  if (!tokens.length) return []
  return list.filter((p) => {
    const hay = normalize(`${p.title} ${p.zone} ${p.type} ${p.amenities.join(' ')}`)
    return tokens.every((t) => hay.includes(t))
  })
}
