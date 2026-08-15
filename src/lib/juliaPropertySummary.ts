import type { Property } from '../types/property'

function formatPrice(price: number, currency: Property['currency'], language: string) {
  const locale = language.startsWith('en') ? 'en-US' : 'es-AR'
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(price)
  } catch {
    return `${currency} ${price}`
  }
}

/** Gancho de venta corto con solo hechos del listing. */
export function salesHookForProperty(p: Property, language = 'es'): string {
  const en = language.startsWith('en')
  const bits: string[] = []

  if (p.featured) bits.push(en ? 'featured' : 'destacada')
  if (p.parking) bits.push(en ? 'parking' : 'cochera')
  if (p.pets) bits.push(en ? 'pets ok' : 'acepta mascotas')

  const topAmenities = p.amenities.slice(0, 2)
  bits.push(...topAmenities.map((a) => a.toLowerCase()))

  const hook = bits.slice(0, 3).join(en ? ', ' : ', ')
  const firstSentence = p.description.split(/(?<=[.!?])\s+/)[0]?.trim() ?? ''
  const teaser = firstSentence.length > 120 ? `${firstSentence.slice(0, 117)}…` : firstSentence

  if (en) {
    return hook ? `${hook}. ${teaser}` : teaser
  }
  return hook ? `${hook}. ${teaser}` : teaser
}

/** Resumen enriquecido para que Julia argumente la venta con datos reales. */
export function propertySummaryForJulia(p: Property, language = 'es') {
  return {
    slug: p.slug,
    title: p.title,
    zone: p.zone,
    type: p.type,
    price: p.price,
    priceLabel: formatPrice(p.price, p.currency, language),
    currency: p.currency,
    rooms: p.rooms,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    sqm: p.sqm,
    parking: p.parking,
    pets: p.pets,
    expenses: p.expenses,
    expensesLabel:
      p.expenses == null
        ? null
        : formatPrice(p.expenses, p.currency, language),
    amenities: p.amenities.slice(0, 6),
    pitch: salesHookForProperty(p, language),
    description: p.description.slice(0, 220),
    imageCount: p.images.length,
    featured: p.featured,
  }
}
