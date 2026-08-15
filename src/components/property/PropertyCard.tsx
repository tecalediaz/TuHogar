import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Property } from '../../types/property'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { CARD_RADIUS, CARD_RADIUS_TOP } from '../../lib/cardClass'
import { formatPriceArs } from '../../lib/format'
import { propertyTypeLabelKey } from '../../lib/propertyType'
import { Badge } from '../ui/Badge'
import { PropertyTiltImage } from './PropertyTiltImage'

export function PropertyCard({
  property,
  highlight,
}: {
  property: Property
  highlight?: boolean
}) {
  const { t, i18n } = useTranslation()
  const localized = useLocalizedProperty(property)

  return (
    <article
      data-property-id={property.id}
      className={clsx(
        'group relative flex h-full flex-col bg-sand ring-1 ring-chocolate/10 transition duration-500 will-change-transform hover:-translate-y-2',
        CARD_RADIUS,
        highlight && 'ring-2 ring-gold/60',
      )}
    >
      <Link to={`/propiedades/${property.slug}`} className="absolute inset-0 z-10" aria-label={localized.title} />
      <PropertyTiltImage
        src={property.images[0]}
        className={clsx('aspect-[4/3] w-full overflow-hidden border-b border-chocolate/10', CARD_RADIUS_TOP)}
        maxTilt={6}
      />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-cream/95 text-carbon">
            {t(propertyTypeLabelKey(property.type, 'short'))}
          </Badge>
          <Badge className="bg-gold text-cream">{property.zone}</Badge>
        </div>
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
