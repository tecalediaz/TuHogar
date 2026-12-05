import type { PropertyType } from '../types/property'

const TYPE_LABEL_KEYS: Record<PropertyType, { short: string; full: string }> = {
  departamento: { short: 'property.typeApartment', full: 'property.typeApartmentFull' },
  ph: { short: 'property.typePh', full: 'property.typePhFull' },
  casa: { short: 'property.typeHouse', full: 'property.typeHouse' },
}

export function propertyTypeLabelKey(type: PropertyType, variant: 'short' | 'full' = 'full') {
  return TYPE_LABEL_KEYS[type][variant]
}
