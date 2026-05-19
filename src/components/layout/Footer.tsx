import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { brand } from '../../config/brand'

const link = ({ isActive }: { isActive: boolean }) =>
  [
    'text-sm font-semibold tracking-wide transition',
    isActive ? 'text-gold' : 'text-ivory/80 hover:text-ivory',
  ].join(' ')

const FOOTER_YEAR = 2025

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-white/10 bg-ink text-ivory">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-3 md:px-8">
        <div className="space-y-4">
          <img src={brand.assets.isotipoLight} alt={brand.name} className="h-12 w-auto" />
          <p className="max-w-xs text-sm leading-relaxed text-ivory/75">{t('brand.tagline')}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ivory/60">{t('footer.nav')}</p>
          <nav className="mt-4 flex flex-col gap-3">
            <NavLink to="/" className={link}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/propiedades" className={link}>
              {t('nav.properties')}
            </NavLink>
            <NavLink to="/contacto" className={link}>
              {t('nav.contact')}
            </NavLink>
          </nav>
        </div>
        <div className="space-y-3 text-sm text-ivory/80">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ivory/60">{t('footer.office')}</p>
          <p className="leading-relaxed">{brand.address}</p>
          <p className="leading-relaxed">{t('brand.hours')}</p>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
          <p className="font-display text-lg text-ivory/90">
            {t('footer.copyright', { year: FOOTER_YEAR, name: brand.name })}
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-ivory/55">
            <Link
              to="/propiedades"
              className="font-semibold text-gold underline-offset-4 transition hover:text-ivory hover:underline"
            >
              {t('footer.viewProperties')}
            </Link>
            <span className="text-ivory/35" aria-hidden>
              ·
            </span>
            <span>
              {t('footer.designedBy')}{' '}
              <a
                href={brand.credits.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ivory/75 underline-offset-4 transition hover:text-gold hover:underline"
              >
                {brand.credits.label}
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
