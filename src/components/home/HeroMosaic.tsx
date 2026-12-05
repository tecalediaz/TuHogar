import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { properties } from '../../data/properties'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { catalogNumber } from '../../lib/zoneTiles'
import { Tile } from '../tiles/Tile'
import { ArrowRightIcon } from '../ui/icons'
import { AnnotatedPhoto } from './AnnotatedPhoto'
import { HeroSearch } from './HeroSearch'

const cover = properties[0]!

/** Cada celda del paño se asienta con un pequeño retraso: la colocación de las baldosas. */
function lay(i: number): CSSProperties {
  return { animationDelay: `${0.08 + i * 0.09}s` }
}

export function HeroMosaic() {
  const { t } = useTranslation()
  const localized = useLocalizedProperty(cover)
  
  return (
    <section aria-labelledby="hero-title" className="px-2 pt-2 sm:px-3 sm:pt-3">
      <div className="pano mx-auto max-w-[1680px] grid-cols-2 lg:h-[calc(100svh-4rem-1.5rem)] lg:max-h-[880px] lg:min-h-[640px] lg:grid-cols-6 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_8.75rem]">
        <div
          className="settle col-span-2 flex flex-col justify-between gap-10 bg-marca p-6 text-on-marca sm:p-8 lg:row-span-2 xl:p-10"
          style={lay(0)}
        >
          <h1 id="hero-title" className="display text-[clamp(2.3rem,3.1vw,3.6rem)]">
            {t('home.hero.title')}
          </h1>
          <div className="space-y-5">
            <p className="max-w-[36ch] text-[1.05rem] leading-relaxed text-on-marca">{t('home.hero.lead')}</p>
            <Link
              to="/propiedades"
              className="group inline-flex items-center gap-2 border-b-[3px] border-on-marca pb-1 font-semibold text-on-marca"
            >
              {t('home.latest.all', { count: properties.length })}
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="settle relative col-span-2 lg:col-span-4 lg:row-span-2" style={lay(1)}>
          <AnnotatedPhoto
            src={cover.images[0]}
            alt={t('property.coverAlt', { title: localized.title, zone: cover.zone })}
            notes={cover.notes}
            eager
            className="aspect-[4/3] h-full w-full sm:aspect-[16/10] lg:aspect-auto"
          />
          <Link
            to={`/propiedades/${cover.slug}`}
            className="group absolute bottom-0 right-0 flex max-w-[calc(100%-1rem)] items-center gap-4 bg-tile py-3 pl-4 pr-3 text-ink transition-colors hover:bg-ground"
          >
            <span className="min-w-0">
              <span className="plate block text-[0.7rem] text-ink-3">
                N.º {catalogNumber(cover.ref)} · {cover.zone}
              </span>
              <span className="block truncate font-semibold">{localized.title}</span>
            </span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-ground transition-transform group-hover:translate-x-0.5">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="settle relative z-30 col-span-2 lg:col-span-4" style={lay(2)}>
          <HeroSearch />
        </div>

        <div className="settle relative hidden lg:block" style={lay(3)} aria-hidden>
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[3px] bg-joint">
            <Tile pattern="roseton" palette="marca" className="h-full w-full" />
            <Tile pattern="roseton" palette="marca" rotate={90} className="h-full w-full" />
            <Tile pattern="roseton" palette="marca" rotate={270} className="h-full w-full" />
            <Tile pattern="roseton" palette="marca" rotate={180} className="h-full w-full" />
          </div>
        </div>
        <Link
          to="/contacto"
          className="settle group col-span-2 flex items-center justify-between gap-4 bg-tile p-5 transition-colors hover:bg-ground lg:col-span-1 lg:items-end"
          style={lay(4)}
        >
          <span className="flex w-full items-end justify-between gap-3">
            <span className="font-semibold leading-snug">{t('home.hero.visitCta')}</span>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-marca-ink transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </section>
  )
}
