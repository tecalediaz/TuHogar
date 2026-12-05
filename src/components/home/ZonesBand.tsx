import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { countByZone } from '../../data/properties'
import { zoneRegion, zones } from '../../data/zones'
import { propertySearchHref } from '../../lib/searchParams'
import { zoneTile } from '../../lib/zoneTiles'
import { Tile } from '../tiles/Tile'
import { SectionHead } from './SectionHead'

export function ZonesBand() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="zones-title" className="bg-grafito px-2 py-20 text-on-dark sm:px-3 md:py-28">
      <div className="mx-auto max-w-[1680px]">
        <SectionHead id="zones-title" tone="dark" title={t('home.zones.title')} lead={t('home.zones.lead')} className="px-2 sm:px-5" />
        <ul className="mt-10 grid grid-cols-2 gap-[3px] border-[3px] border-grafito-2 bg-grafito-2 sm:grid-cols-3 lg:grid-cols-6">
          {zones.map((zone) => {
            const tile = zoneTile(zone)
            const count = countByZone(zone)
            return (
              <li key={zone}>
                <Link
                  to={propertySearchHref({ zona: zone })}
                  className="group flex h-full flex-col gap-4 bg-grafito p-4 transition-colors hover:bg-grafito-2"
                >
                  <span className="block aspect-square w-14 overflow-hidden">
                    <Tile
                      pattern={tile.pattern}
                      palette={tile.palette}
                      className="h-full w-full transition-transform duration-700 ease-[var(--ease-settle)] group-hover:rotate-90"
                    />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold leading-tight [font-stretch:108%]">{zone}</span>
                    <span className="plate mt-1 block text-[0.7rem] text-on-dark-2">
                      {zoneRegion[zone]} · {t('home.zones.count', { count })}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
