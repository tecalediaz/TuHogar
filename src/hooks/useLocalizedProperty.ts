import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { propertyDataEn } from '../i18n/propertyData.en'
import type { Property } from '../types/property'

export type LocalizedProperty = {
  title: string
  description: string
  amenities: string[]
}

export function useLocalizedProperty(property: Property): LocalizedProperty
export function useLocalizedProperty(property: Property | undefined): LocalizedProperty | null
export function useLocalizedProperty(property: Property | undefined): LocalizedProperty | null {
  const { i18n } = useTranslation()

  return useMemo(() => {
    if (!property) return null
    if (!i18n.language.startsWith('en')) {
      return {
        title: property.title,
        description: property.description,
        amenities: property.amenities,
      }
    }
    const en = propertyDataEn[property.id]
    if (!en) {
      return {
        title: property.title,
        description: property.description,
        amenities: property.amenities,
      }
    }
    return en
  }, [i18n.language, property])
}
