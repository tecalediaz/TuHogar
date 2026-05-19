import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getFeaturedProperties } from '../../data/properties'
import { useGsapReveal } from '../../hooks/useGsapReveal'
import { PropertyCard } from '../property/PropertyCard'

export function FeaturedSection() {
  const { t } = useTranslation()
  const ref = useGsapReveal<HTMLElement>({ y: 56, stagger: 0.12 })
  const items = getFeaturedProperties(6)

  return (
    <section ref={ref} className="bg-cream py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-12 px-4 md:px-8">
        <header className="max-w-3xl">
          <h2 data-reveal className="font-display text-4xl text-carbon md:text-5xl">
            {t('featured.title')}
          </h2>
        </header>

        <div
          role="region"
          aria-label={t('featured.aria')}
          className={clsx(
            'flex gap-5 overflow-x-auto scroll-smooth -mx-4 px-4 pt-2 pb-12',
            'snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
            'md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:py-0 md:pb-0 md:pt-0 md:snap-none',
            'xl:grid-cols-3',
          )}
        >
          {items.map((p) => (
            <div
              key={p.id}
              data-reveal
              className="w-[min(82vw,300px)] shrink-0 snap-start py-1 md:w-auto md:shrink md:py-0"
            >
              <PropertyCard property={p} />
            </div>
          ))}
        </div>

        <div data-reveal>
          <Link
            to="/propiedades"
            className="inline-flex text-sm font-semibold text-gold underline-offset-4 hover:underline"
          >
            {t('featured.viewAll')}
          </Link>
        </div>
      </div>
    </section>
  )
}
