import type { PropertyFilters, PropertySort } from '../data/properties'
import { PROPERTY_TYPES, type PropertyType } from '../types/property'

function numberParam(sp: URLSearchParams, key: string): number | undefined {
  const raw = sp.get(key)
  if (raw == null || raw === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : undefined
}

export function parsePropertySearchParams(sp: URLSearchParams): PropertyFilters {
  const tipoRaw = sp.get('tipo') ?? ''
  const tipo: PropertyFilters['tipo'] = PROPERTY_TYPES.includes(tipoRaw as PropertyType)
    ? (tipoRaw as PropertyType)
    : ''

  const zona = sp.get('zona') ?? ''

  const ambRaw = sp.get('ambientes') ?? ''
  const ambientes: PropertyFilters['ambientes'] =
    ambRaw === '1' || ambRaw === '2' || ambRaw === '3' || ambRaw === '4' ? ambRaw : ''

  const ordenRaw = (sp.get('orden') ?? 'recent') as PropertySort
  const sort: PropertySort = ['price-asc', 'price-desc', 'recent'].includes(ordenRaw) ? ordenRaw : 'recent'

  return {
    tipo,
    zona,
    precioMin: numberParam(sp, 'precioMin'),
    precioMax: numberParam(sp, 'precioMax'),
    ambientes,
    sort,
  }
}

/** Solo escribe en la URL los filtros que tienen valor: enlaces cortos y compartibles. */
export function buildPropertySearchParams(filters: Partial<PropertyFilters> = {}): URLSearchParams {
  const sp = new URLSearchParams()
  if (filters.tipo) sp.set('tipo', filters.tipo)
  if (filters.zona) sp.set('zona', filters.zona)
  if (filters.ambientes) sp.set('ambientes', filters.ambientes)
  if (filters.precioMin) sp.set('precioMin', String(filters.precioMin))
  if (filters.precioMax) sp.set('precioMax', String(filters.precioMax))
  if (filters.sort && filters.sort !== 'recent') sp.set('orden', filters.sort)
  return sp
}

export function propertySearchHref(filters: Partial<PropertyFilters> = {}): string {
  const qs = buildPropertySearchParams(filters).toString()
  return qs ? `/propiedades?${qs}` : '/propiedades'
}
