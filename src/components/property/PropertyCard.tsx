import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { monthlyTotal } from '../../data/properties'
import { useFavorites } from '../../hooks/useFavorites'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { formatPriceArs } from '../../lib/format'
import { propertyTypeLabelKey } from '../../lib/propertyType'
import { catalogNumber, zoneTile } from '../../lib/zoneTiles'
import type { Property } from '../../types/property'
import { Tile } from '../tiles/Tile'
import { HeartIcon } from '../ui/icons'
import { AvailabilityTag } from './AvailabilityTag'

type Props = {
  property: Property
  highlight?: boolean
  /** Carga prioritaria para las primeras fichas visibles. */
  eager?: boolean
  className?: string
}

export function PropertyCard({ property, highlight, eager, className }: Props) {
  const { t, i18n } = useTranslation()
  const localized = useLocalizedProperty(property)
  const { has, toggle } = useFavorites()
  const saved = has(property.slug)
  const tile = zoneTile(property.zone)
  const lang = i18n.language

  return (
    <article
      data-property-id={property.id}
      className={clsx(
        'group relative flex h-full flex-col bg-tile transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] has-[a:focus-visible]:outline-3 has-[a:focus-visible]:-outline-offset-3 has-[a:focus-visible]:outline-marca-ink',
        highlight && 'outline-3 outline-offset-0 outline-marca',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sunk">
        <img
          src={property.images[0]}
          alt={t('property.coverAlt', { title: localized.title, zone: property.zone })}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-settle)] group-hover:scale-[1.04]"
        />
        <div className="absolute left-0 top-0 h-11 w-11 border-b-[3px] border-r-[3px] border-joint">
          <Tile
            pattern={tile.pattern}
            palette={tile.palette}
            className="h-full w-full transition-transform duration-700 ease-[var(--ease-settle)] group-hover:rotate-90"
          />
        </div>
        <AvailabilityTag availableFrom={property.availableFrom} className="absolute bottom-0 left-0" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <p className="plate flex flex-wrap items-center gap-x-2 text-[0.7rem] text-ink-3">
          <span>N.º {catalogNumber(property.ref)}</span>
          <span aria-hidden>·</span>
          <span>{t(propertyTypeLabelKey(property.type, 'full'))}</span>
          <span aria-hidden>·</span>
          <span className="text-ink-2">{property.zone}</span>
        </p>
        <h3 className="text-[1.12rem] font-semibold leading-snug [font-stretch:104%] text-ink">
          <Link
            to={`/propiedades/${property.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {localized.title}
          </Link>
        </h3>
        <p className="nums text-sm text-ink-2">
          {property.sqm} m² · {t('property.roomsCount', { count: property.rooms })}
          {property.bedrooms > 0 ? ` · ${t('property.bedsCount', { count: property.bedrooms })}` : ''}
          {` · ${t('property.bathsCount', { count: property.bathrooms })}`}
        </p>

        <div className="mt-auto border-t-[3px] border-ground pt-3">
          <p className="plate text-[0.7rem] text-ink-3">{t('property.totalPerMonth')}</p>
          <p className="nums mt-1 text-[1.35rem] font-bold leading-none tracking-tight [font-stretch:96%]">
            {formatPriceArs(monthlyTotal(property), lang)}
          </p>
          <p className="nums mt-1.5 text-xs text-ink-3">
            {property.expenses
              ? t('property.rentPlusExpenses', {
                  rent: formatPriceArs(property.price, lang),
                  expenses: formatPriceArs(property.expenses, lang),
                })
              : t('property.noExpenses')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => toggle(property.slug)}
        aria-pressed={saved}
        aria-label={saved ? t('property.unsave', { title: localized.title }) : t('property.save', { title: localized.title })}
        className={clsx(
          'absolute right-0 top-0 z-10 inline-flex h-11 w-11 items-center justify-center border-b-[3px] border-l-[3px] border-joint transition-colors',
          saved ? 'bg-marca text-on-marca' : 'bg-tile text-ink hover:text-marca-ink',
        )}
      >
        <HeartIcon className="h-[18px] w-[18px]" filled={saved} />
      </button>
    </article>
  )
}
