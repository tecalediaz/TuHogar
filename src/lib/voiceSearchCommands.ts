import { zones } from '../data/zones'
import type { PropertyFilters } from '../data/properties'

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

/** Interpreta una frase hablada y la convierte en filtros de búsqueda (demo). */
export function parseVoiceTranscript(transcript: string): Partial<PropertyFilters> | null {
  const text = normalize(transcript)

  if (/\b(casa|casas|house|houses|home|homes)\b/.test(text)) {
    return { tipo: 'casa' }
  }

  if (/\b(caba[nñ]a|caba[nñ]as|cabin|cabins)\b/.test(text)) {
    return { tipo: 'cabana' }
  }

  if (/\b(hotel|hoteles|hotels)\b/.test(text)) {
    return { tipo: 'hotel' }
  }

  if (
    /\b(departamento|departamentos|depto|deptos|apartamento|apartment|apartments)\b/.test(text)
  ) {
    return { tipo: 'departamento' }
  }

  for (const zone of zones) {
    if (text.includes(normalize(zone))) {
      return { zona: zone }
    }
  }

  return null
}
