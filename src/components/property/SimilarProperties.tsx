import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Property } from '../../types/property'
import { PropertyCard } from './PropertyCard'

export function SimilarProperties({ items }: { items: Property[] }) {
  const { t } = useTranslation()
  if (!items.length) return null
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">{t('property.similarBadge')}</p>
          <h2 className="font-display text-3xl text-carbon md:text-4xl">{t('property.similarTitle')}</h2>
        </div>
        <Link
          to="/propiedades"
          className="text-sm font-semibold text-gold underline-offset-4 hover:underline"
        >
          {t('property.similarLink')}
        </Link>
      </div>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </section>
  )
}
