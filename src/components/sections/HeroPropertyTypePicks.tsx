import type { ReactElement, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { propertyTypeLabelKey } from '../../lib/propertyType'
import { propertySearchHref } from '../../lib/searchParams'
import type { PropertyType } from '../../types/property'

const TYPE_PICKS: { type: PropertyType; Icon: (props: SVGProps<SVGSVGElement>) => ReactElement }[] = [
  { type: 'casa', Icon: CasaIcon },
  { type: 'departamento', Icon: DepartamentoIcon },
  { type: 'hotel', Icon: HotelIcon },
  { type: 'cabana', Icon: CabanaIcon },
]

export function HeroPropertyTypePicks() {
  const { t } = useTranslation()

  return (
    <section className="border-b border-edge bg-cream px-4 py-10 md:px-8 md:py-12">
      <div className="mx-auto max-w-7xl">
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          {t('hero.typePicks.title')}
        </p>
        <div
          className="mx-auto grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8"
          aria-label={t('hero.typePicks.aria')}
        >
          {TYPE_PICKS.map(({ type, Icon }) => (
            <Link
              key={type}
              to={propertySearchHref({ tipo: type })}
              className="group flex flex-col items-center gap-3 transition hover:text-gold"
            >
              <Icon
                className="h-10 w-10 text-gold transition group-hover:scale-105 sm:h-11 sm:w-11"
                strokeWidth={1.65}
              />
              <span className="text-center text-sm font-semibold text-carbon">{t(propertyTypeLabelKey(type))}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function CasaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden {...props}>
      <path d="M4 14 16 5l12 9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 13v12h16V13" strokeLinejoin="round" />
      <path d="M13 25v-6h6v6" strokeLinejoin="round" />
      <path d="M20 9.5h3v3" strokeLinecap="round" />
    </svg>
  )
}

function DepartamentoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden {...props}>
      <rect x="7" y="5" width="18" height="23" rx="1.5" />
      <path d="M11 10h3M18 10h3M11 15h3M18 15h3M11 20h3M18 20h3" strokeLinecap="round" />
      <path d="M16 5v23" strokeLinecap="round" opacity="0.35" />
    </svg>
  )
}

function HotelIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden {...props}>
      <path d="M5 26V12l11-6 11 6v14" strokeLinejoin="round" />
      <path d="M5 26h22" strokeLinecap="round" />
      <path d="M12 26v-8h8v8" strokeLinejoin="round" />
      <path d="M14 14h4M14 18h4" strokeLinecap="round" />
      <circle cx="23" cy="9" r="2.25" />
    </svg>
  )
}

function CabanaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden {...props}>
      <path d="M4 24 16 8l12 16" strokeLinejoin="round" />
      <path d="M9 24h14" strokeLinecap="round" />
      <path d="M16 8v16" strokeLinecap="round" opacity="0.35" />
      <path d="M6 27c2-1.5 4-2 10-2s8 .5 10 2" strokeLinecap="round" />
      <path d="M22 20l2-3M24 18l1.5-2" strokeLinecap="round" />
    </svg>
  )
}
