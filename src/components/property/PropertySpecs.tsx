import { useTranslation } from 'react-i18next'
import type { Property } from '../../types/property'
import { formatNumber, formatPriceArs } from '../../lib/format'

export function PropertySpecs({ property }: { property: Property }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  const primary = [
    { label: t('property.specs.sqm'), value: `${formatNumber(property.sqm, lang)} m²` },
    { label: t('property.specs.rooms'), value: `${property.rooms}` },
    { label: t('property.specs.bedrooms'), value: `${property.bedrooms}` },
    { label: t('property.specs.bathrooms'), value: `${property.bathrooms}` },
  ]

  const secondary = [
    {
      label: t('property.specs.parking'),
      value: property.parking ? t('property.specs.yes') : t('property.specs.no'),
    },
    {
      label: t('property.specs.pets'),
      value: property.pets ? t('property.specs.petsAllowed') : t('property.specs.no'),
    },
    {
      label: t('property.specs.expenses'),
      value: property.expenses != null ? formatPriceArs(property.expenses, lang) : t('property.specs.na'),
    },
  ]

  return (
    <section className="border-y border-edge">
      <dl className="grid grid-cols-2 divide-x divide-y divide-edge sm:grid-cols-4 sm:divide-y-0">
        {primary.map((it) => (
          <div key={it.label} className="px-4 py-5 sm:px-5 sm:py-6">
            <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
              {it.label}
            </dt>
            <dd className="mt-1.5 font-display text-2xl leading-none text-carbon sm:text-[1.75rem]">
              {it.value}
            </dd>
          </div>
        ))}
      </dl>

      <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-t border-edge py-3.5">
        {secondary.map((it) => (
          <div key={it.label} className="flex min-w-0 items-baseline gap-2">
            <dt className="shrink-0 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
              {it.label}
            </dt>
            <dd className="font-display text-base leading-none text-carbon">{it.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
