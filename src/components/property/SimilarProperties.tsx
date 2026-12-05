import { useTranslation } from 'react-i18next'
import type { Property } from '../../types/property'
import { SectionHead } from '../home/SectionHead'
import { PropertyCard } from './PropertyCard'

export function SimilarProperties({ items }: { items: Property[] }) {
  const { t } = useTranslation()
  if (!items.length) return null
  return (
    <section aria-labelledby="similar-title" className="space-y-8">
      <SectionHead
        id="similar-title"
        title={t('property.similarTitle')}
        link={{ to: '/propiedades', label: t('property.similarLink') }}
      />
      <div className="pano md:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </section>
  )
}
