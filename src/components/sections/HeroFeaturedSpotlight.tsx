import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getFeaturedProperties } from '../../data/properties'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { CARD_RADIUS } from '../../lib/cardClass'
import { formatPriceArs } from '../../lib/format'
import { PropertyTiltImage } from '../property/PropertyTiltImage'
import type { Property } from '../../types/property'

const INTERVAL_MS = 7000
const FADE_MS = 420

function SpotlightSlide({ property, visible }: { property: Property; visible: boolean }) {
  const { t, i18n } = useTranslation()
  const localized = useLocalizedProperty(property)

  return (
    <Link
      to={`/propiedades/${property.slug}`}
      className={clsx(
        'col-start-1 row-start-1 flex flex-col overflow-hidden transition-opacity duration-[420ms] md:flex-row',
        visible ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
      )}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 md:aspect-auto md:min-h-[300px] md:w-[55%] lg:min-h-[320px]">
        <PropertyTiltImage
          src={property.images[0]}
          alt={`${property.zone} · ${localized?.title ?? ''}`}
          className="h-full w-full"
          maxTilt={7}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 px-5 py-5 pb-10 md:w-[45%] md:px-8 md:py-8 md:pb-8">
        <div className="min-w-0 space-y-2 md:space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">{property.zone}</p>
          <h3 className="font-display text-xl leading-snug text-carbon md:text-2xl lg:text-3xl">
            {localized?.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted md:line-clamp-3">
            {localized?.description}
          </p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-edge pt-4">
          <p className="font-display text-lg text-gold md:text-xl">
            {formatPriceArs(property.price, i18n.language)}
            <span className="ml-1 font-sans text-xs text-muted md:text-sm">{t('property.perMonth')}</span>
          </p>
          <p className="text-xs text-muted md:text-sm">
            {t('property.roomsShort', {
              rooms: property.rooms,
              sqm: property.sqm,
              beds: property.bedrooms,
            })}
          </p>
        </div>
      </div>
    </Link>
  )
}

export function HeroFeaturedSpotlight() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const featured = getFeaturedProperties(8)
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (featured.length <= 1) return

    const id = window.setInterval(() => {
      if (reduced) {
        setActive((i) => (i + 1) % featured.length)
        return
      }
      setVisible(false)
      window.setTimeout(() => {
        setActive((i) => (i + 1) % featured.length)
        setVisible(true)
      }, FADE_MS)
    }, INTERVAL_MS)

    return () => window.clearInterval(id)
  }, [featured.length, reduced])

  if (featured.length === 0) return null

  return (
    <div className="mt-12 md:mt-20">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ivory/60">
            {t('hero.spotlight.eyebrow')}
          </p>
          <h2 className="mt-1 font-display text-xl text-ivory md:text-3xl">{t('hero.spotlight.title')}</h2>
        </div>
        <Link
          to="/propiedades"
          className="text-sm font-semibold text-gold underline-offset-4 hover:underline"
        >
          {t('hero.quickPicksViewAll')}
        </Link>
      </div>

      <div className={clsx('relative overflow-hidden border border-white/15 bg-surface/95 backdrop-blur-md', CARD_RADIUS)}>
        <div className="grid">
          {featured.map((property, index) => (
            <SpotlightSlide
              key={property.id}
              property={property}
              visible={index === active && visible}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-start bg-gradient-to-t from-surface/95 via-surface/70 to-transparent px-5 pb-4 pt-10 md:justify-end md:px-8 md:pb-6">
          <div className="pointer-events-auto flex gap-1.5">
            {featured.map((p, index) => (
              <button
                key={p.id}
                type="button"
                aria-label={t('hero.spotlight.goTo', { n: index + 1 })}
                onClick={() => {
                  setActive(index)
                  setVisible(true)
                }}
                className={clsx(
                  'h-1.5 transition-all',
                  index === active ? 'w-6 bg-gold' : 'w-1.5 bg-carbon/25 dark:bg-ivory/35',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
