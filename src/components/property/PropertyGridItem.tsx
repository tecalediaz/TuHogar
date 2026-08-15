import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Property } from '../../types/property'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { CARD_RADIUS } from '../../lib/cardClass'
import { formatPriceArs } from '../../lib/format'
import { propertyTypeLabelKey } from '../../lib/propertyType'
import { PropertyTiltImage } from './PropertyTiltImage'

type PropertyGridItemProps = {
  property: Property
  highlight?: boolean
  /** Solo el título enlaza al detalle; el resto de la card no es interactivo (p. ej. carrusel con drag). */
  linkTitleOnly?: boolean
}

export function PropertyGridItem({ property, highlight, linkTitleOnly }: PropertyGridItemProps) {
  const { t, i18n } = useTranslation()
  const localized = useLocalizedProperty(property)
  const detailHref = `/propiedades/${property.slug}`

  const image = (
    <PropertyTiltImage
      src={property.images[0]}
      className={clsx('aspect-[4/5] overflow-hidden bg-sand/40 sm:aspect-[3/4]', CARD_RADIUS)}
      maxTilt={linkTitleOnly ? 0 : 10}
      interactive={!linkTitleOnly}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent px-3 pb-3 pt-10">
        <p className="font-display text-lg leading-tight text-ivory">
          {formatPriceArs(property.price, i18n.language)}
        </p>
        <p className="text-[11px] text-ivory/75">{t('property.perMonth')}</p>
      </div>
    </PropertyTiltImage>
  )

  const body = (
    <div className="flex flex-1 flex-col gap-2 pt-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
        {property.zone}
        <span className="mx-1.5 text-edge-strong" aria-hidden>
          ·
        </span>
        <span className="text-muted">{t(propertyTypeLabelKey(property.type, 'short'))}</span>
      </p>
      <h2 className="font-display text-base leading-snug lg:text-lg">
        {linkTitleOnly ? (
          <Link
            to={detailHref}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative z-10 text-carbon transition hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {localized?.title}
          </Link>
        ) : (
          <span className="text-carbon transition group-hover:text-gold">{localized?.title}</span>
        )}
      </h2>
      <p className="mt-auto text-xs text-muted">
        {t('property.roomsShort', {
          rooms: property.rooms,
          sqm: property.sqm,
          beds: property.bedrooms,
        })}
      </p>
    </div>
  )

  return (
    <article
      data-property-id={property.id}
      data-grid-item
      className={clsx(
        'transition',
        CARD_RADIUS,
        highlight && 'ring-2 ring-gold/50 ring-offset-2 ring-offset-cream',
      )}
    >
      {linkTitleOnly ? (
        <div className="flex h-full flex-col">
          <div className="pointer-events-none">{image}</div>
          {body}
        </div>
      ) : (
        <Link to={detailHref} className="group flex h-full flex-col">
          {image}
          {body}
        </Link>
      )}
    </article>
  )
}
