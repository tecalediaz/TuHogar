import { brand } from '../config/brand'
import type { PropertyFilters, PropertySort } from '../data/properties'
import { PROPERTY_TYPES, type PropertyType } from '../types/property'

export function parsePropertySearchParams(sp: URLSearchParams): PropertyFilters {
  const tipoRaw = sp.get('tipo') ?? ''
  const tipo: PropertyFilters['tipo'] = PROPERTY_TYPES.includes(tipoRaw as PropertyType)
    ? (tipoRaw as PropertyType)
    : ''

  const zona = sp.get('zona') ?? ''

  const pmn = Number(sp.get('precioMin'))
  const pmx = Number(sp.get('precioMax'))
  const precioMin = Number.isFinite(pmn) ? pmn : undefined
  const precioMax = Number.isFinite(pmx) ? pmx : undefined

  const ambRaw = sp.get('ambientes') ?? ''
  const ambientes: PropertyFilters['ambientes'] =
    ambRaw === '1' || ambRaw === '2' || ambRaw === '3' || ambRaw === '4' ? ambRaw : ''

  const ordenRaw = (sp.get('orden') ?? 'recent') as PropertySort
  const sort: PropertySort = ['price-asc', 'price-desc', 'recent'].includes(ordenRaw)
    ? ordenRaw
    : 'recent'

  return { tipo, zona, precioMin, precioMax, ambientes, sort }
}

export function buildDefaultSearchParams(): URLSearchParams {
  const sp = new URLSearchParams()
  sp.set('precioMin', String(brand.priceRange.min))
  sp.set('precioMax', String(brand.priceRange.max))
  sp.set('orden', 'recent')
  return sp
}

export function buildPropertySearchParams(filters: Partial<PropertyFilters> = {}): URLSearchParams {
  const sp = buildDefaultSearchParams()

  if (filters.tipo) sp.set('tipo', filters.tipo)
  else sp.delete('tipo')

  if (filters.zona) sp.set('zona', filters.zona)
  else sp.delete('zona')

  if (filters.ambientes) sp.set('ambientes', filters.ambientes)
  else sp.delete('ambientes')

  if (filters.precioMin != null) sp.set('precioMin', String(filters.precioMin))
  if (filters.precioMax != null) sp.set('precioMax', String(filters.precioMax))

  if (filters.sort) sp.set('orden', filters.sort)

  return sp
}

export function propertySearchHref(filters: Partial<PropertyFilters> = {}): string {
  const qs = buildPropertySearchParams(filters).toString()
  return qs ? `/propiedades?${qs}` : '/propiedades'
}
