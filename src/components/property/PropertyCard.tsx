import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Property } from '../../types/property'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { formatPriceArs } from '../../lib/format'
import { Badge } from '../ui/Badge'

export function PropertyCard({
  property,
  highlight,
}: {
  property: Property
  highlight?: boolean
}) {
  const { t, i18n } = useTranslation()
  const localized = useLocalizedProperty(property)
  const cover = property.images[0]

  return (
    <article
      data-property-id={property.id}
      className={[
        'group relative flex h-full flex-col rounded-3xl bg-sand shadow-[0_18px_50px_-28px_rgba(60,47,47,0.2)] ring-1 ring-chocolate/10 transition duration-500 will-change-transform',
        highlight ? 'ring-2 ring-gold/60 shadow-[0_22px_60px_-24px_rgba(212,160,23,0.45)]' : '',
        'hover:-translate-y-2 hover:shadow-[0_28px_70px_-30px_rgba(60,47,47,0.45)]',
      ].join(' ')}
    >
      <Link to={`/propiedades/${property.slug}`} className="absolute inset-0 z-10" aria-label={localized.title} />
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-3xl">
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/45 via-transparent to-transparent" />
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
          <Badge className="bg-cream/95 text-carbon">
            {property.type === 'casa' ? t('property.typeHouse') : t('property.typeApartment')}
          </Badge>
          <Badge className="bg-gold text-cream">{property.zone}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="font-display text-xl leading-snug text-carbon md:text-2xl">{localized.title}</h3>
          <p className="mt-1 text-sm text-muted">
            {t('property.roomsShort', {
              rooms: property.rooms,
              sqm: property.sqm,
              beds: property.bedrooms,
            })}
          </p>
        </div>
        <p className="line-clamp-2 text-sm text-muted">{localized.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3">
          <p className="font-display text-2xl text-gold">{formatPriceArs(property.price, i18n.language)}</p>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t('property.perMonth')}</span>
        </div>
      </div>
    </article>
  )
}
