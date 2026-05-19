import { brand } from '../config/brand'
import type { PropertyFilters, PropertySort } from '../data/properties'

export function parsePropertySearchParams(sp: URLSearchParams): PropertyFilters {
  const tipoRaw = sp.get('tipo') ?? ''
  const tipo: PropertyFilters['tipo'] =
    tipoRaw === 'departamento' || tipoRaw === 'casa' ? tipoRaw : ''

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
