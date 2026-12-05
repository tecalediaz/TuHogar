function localeTag(lang?: string): string {
  return lang?.startsWith('en') ? 'en-US' : 'es-AR'
}

export function formatPriceArs(value: number, lang?: string): string {
  return new Intl.NumberFormat(localeTag(lang), {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number, lang?: string): string {
  return new Intl.NumberFormat(localeTag(lang)).format(value)
}

export function formatShortDate(iso: string, lang?: string): string {
  return new Intl.DateTimeFormat(localeTag(lang), { day: 'numeric', month: 'short' }).format(new Date(`${iso}T12:00:00`))
}

/** $1,18 M · $890 k — para pines de mapa. */
export function formatPriceShort(value: number, lang?: string): string {
  const tag = localeTag(lang)
  if (value >= 1_000_000) {
    return '$' + new Intl.NumberFormat(tag, { maximumFractionDigits: 2 }).format(value / 1_000_000) + ' M'
  }
  return '$' + new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(value / 1_000) + ' k'
}
