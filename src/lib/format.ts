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
