import { useTranslation } from 'react-i18next'
import type { Property } from '../../types/property'
import { formatNumber, formatPriceArs } from '../../lib/format'

export function PropertySpecs({ property }: { property: Property }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  const items = [
    { label: t('property.specs.sqm'), value: `${formatNumber(property.sqm, lang)} m²` },
    { label: t('property.specs.rooms'), value: `${property.rooms}` },
    { label: t('property.specs.bedrooms'), value: `${property.bedrooms}` },
    { label: t('property.specs.bathrooms'), value: `${property.bathrooms}` },
    { label: t('property.specs.parking'), value: property.parking ? t('property.specs.yes') : t('property.specs.no') },
    { label: t('property.specs.pets'), value: property.pets ? t('property.specs.petsAllowed') : t('property.specs.no') },
    {
      label: t('property.specs.expenses'),
      value: property.expenses != null ? formatPriceArs(property.expenses, lang) : t('property.specs.na'),
    },
  ]

  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-2xl border border-sand bg-cream/60 px-4 py-4 shadow-inner shadow-white/40"
        >
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{it.label}</dt>
          <dd className="mt-1 font-display text-2xl text-carbon">{it.value}</dd>
        </div>
      ))}
    </dl>
  )
}
