import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { properties } from '../../data/properties'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGsapReveal } from '../../hooks/useGsapReveal'
import { CARD_RADIUS } from '../../lib/cardClass'
import { PropertyGridItem } from '../property/PropertyGridItem'

const PREVIEW_LIMIT = 7

const CARD_WIDTH =
  'w-[min(78vw,17.5rem)] shrink-0 snap-start sm:w-[min(42vw,17.5rem)] lg:w-[min(28vw,18rem)]'

function ViewAllCard() {
  const { t } = useTranslation()

  return (
    <Link
      to="/propiedades"
      className={clsx(
        'group flex h-full min-h-[22rem] flex-col items-center justify-center gap-5 bg-sand/50 p-8 text-center transition hover:bg-sand dark:bg-white/[0.03] dark:hover:bg-white/[0.05]',
        CARD_RADIUS,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold transition group-hover:scale-105 group-hover:bg-gold group-hover:text-carbon">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-display text-xl leading-snug text-carbon transition group-hover:text-gold">
        {t('home.carousel.viewAll')}
      </span>
      <span className="text-sm text-muted">{t('home.carousel.viewAllHint', { count: properties.length })}</span>
    </Link>
  )
}

export function PropertiesCarouselSection() {
  const { t } = useTranslation()
  const sectionRef = useGsapReveal<HTMLElement>({ y: 48, stagger: 0.08 })
  const { ref: scrollRef, isDragging, canScroll, onMouseDown } = useDragScroll<HTMLDivElement>()
  const previewProperties = properties.slice(0, PREVIEW_LIMIT)

  return (
    <section
      id="tour-listings"
      ref={sectionRef}
      className="scroll-mt-24 overflow-x-hidden bg-cream py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <header className="mb-8 max-w-2xl md:mb-10">
          <h2 data-reveal className="font-display text-3xl text-carbon md:text-4xl">
            {t('home.carousel.title')}
          </h2>
          <p data-reveal className="mt-2 text-sm text-muted md:text-base">
            {t('home.carousel.subtitle', { count: properties.length })}
          </p>
        </header>

        <div
          id="tour-listings-rail"
          ref={scrollRef}
          role="region"
          aria-label={t('home.carousel.aria')}
          onMouseDown={onMouseDown}
          className={clsx(
            'scrollbar-none flex items-stretch gap-5 overflow-x-auto scroll-smooth -mx-4 px-4 pt-2 pb-4',
            'snap-x snap-mandatory',
            canScroll && 'cursor-grab',
            isDragging && 'cursor-grabbing select-none',
          )}
        >
          {previewProperties.map((p) => (
            <div key={p.id} data-reveal className={CARD_WIDTH}>
              <PropertyGridItem property={p} linkTitleOnly />
            </div>
          ))}
          <div data-reveal className={CARD_WIDTH}>
            <ViewAllCard />
          </div>
        </div>
      </div>
    </section>
  )
}
