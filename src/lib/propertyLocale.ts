import { propertyDataEn } from '../i18n/propertyData.en'
import type { Property } from '../types/property'

export function getPropertyTitle(property: Property, lang: string): string {
  if (lang.startsWith('en')) {
    return propertyDataEn[property.id]?.title ?? property.title
  }
  return property.title
}
