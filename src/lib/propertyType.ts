import type { PropertyType } from '../types/property'

const TYPE_LABEL_KEYS: Record<PropertyType, { short: string; full: string }> = {
  departamento: { short: 'property.typeApartment', full: 'property.typeApartmentFull' },
  casa: { short: 'property.typeHouse', full: 'property.typeHouse' },
  hotel: { short: 'property.typeHotel', full: 'property.typeHotelFull' },
  cabana: { short: 'property.typeCabin', full: 'property.typeCabinFull' },
}

export function propertyTypeLabelKey(type: PropertyType, variant: 'short' | 'full' = 'full') {
  return TYPE_LABEL_KEYS[type][variant]
}
