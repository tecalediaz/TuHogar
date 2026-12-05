import { useTranslation } from 'react-i18next'
import { properties } from '../../data/properties'
import { PropertyCard } from '../property/PropertyCard'
import { SectionHead } from './SectionHead'

export function LatestListings() {
  const { t } = useTranslation()
  const latest = [...properties].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 6)

  return (
    <section id="tour-listings" aria-labelledby="latest-title" className="px-2 py-20 sm:px-3 md:py-28">
      <div className="mx-auto max-w-[1680px]">
        <SectionHead
          id="latest-title"
          title={t('home.latest.title')}
          lead={t('home.latest.lead')}
          link={{ to: '/propiedades', label: t('home.latest.all', { count: properties.length }) }}
          className="px-2 sm:px-5"
        />
        <div
          id="tour-listings-rail"
          className="scrollbar-none mt-10 flex snap-x snap-mandatory gap-[3px] overflow-x-auto border-[3px] border-joint bg-joint md:grid md:grid-cols-2 md:overflow-visible xl:grid-cols-3"
        >
          {latest.map((p, i) => (
            <PropertyCard key={p.id} property={p} eager={i < 3} className="w-[82vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none" />
          ))}
        </div>
      </div>
    </section>
  )
}
