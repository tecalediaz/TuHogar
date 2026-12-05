import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { countByType, monthlyTotal, properties } from '../../data/properties'
import { formatPriceArs } from '../../lib/format'
import { propertySearchHref } from '../../lib/searchParams'
import { TYPE_TILES } from '../../lib/zoneTiles'
import { PROPERTY_TYPES } from '../../types/property'
import { TileQuad } from '../tiles/Tile'
import { ArrowRightIcon } from '../ui/icons'

export function TypePicks() {
  const { t, i18n } = useTranslation()

  return (
    <section id="tour-types" aria-labelledby="types-title" className="px-2 sm:px-3">
      <h2 id="types-title" className="sr-only">
        {t('home.types.title')}
      </h2>
      <div className="pano mx-auto max-w-[1680px] border-t-0 sm:grid-cols-3">
        {PROPERTY_TYPES.map((type) => {
          const tile = TYPE_TILES[type]
          const from = Math.min(...properties.filter((p) => p.type === type).map(monthlyTotal))
          return (
            <Link
              key={type}
              to={propertySearchHref({ tipo: type })}
              className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-5 bg-tile p-4 transition-colors hover:bg-ground sm:grid-cols-[6.5rem_1fr_auto] sm:p-5"
            >
              <TileQuad
                pattern={tile.pattern}
                palette={tile.palette}
                className="aspect-square w-full transition-transform duration-700 ease-[var(--ease-settle)] group-hover:rotate-90"
              />
              <span className="min-w-0">
                <span className="block text-[1.35rem] font-bold leading-tight [font-stretch:112%]">
                  {t(`home.types.names.${type}`)}
                </span>
                <span className="nums mt-1 block text-sm text-ink-3">
                  {t('home.types.count', { count: countByType(type) })}
                  {Number.isFinite(from) ? ` · ${t('home.types.from', { amount: formatPriceArs(from, i18n.language) })}` : ''}
                </span>
              </span>
              <ArrowRightIcon className="h-5 w-5 text-marca-ink transition-transform group-hover:translate-x-1" />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
