import clsx from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { brand } from '../../config/brand'
import { JULIA_VOICE_MODE } from '../../config/juliaVoice'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useFavorites } from '../../hooks/useFavorites'
import { buttonClass } from '../../lib/buttonClass'
import { Logo } from '../brand/Logo'
import { HeartIcon } from '../ui/icons'
import { HeaderJuliaControl } from './HeaderJuliaControl'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const julia = useJuliaVoice()
  const { count: savedCount } = useFavorites()
  const juliaInHeader =
    JULIA_VOICE_MODE === 'realtime' && julia.conversation.active && location.pathname !== '/'

  const navLinks = useMemo(
    () => [
      { to: '/propiedades', label: t('nav.properties'), end: true },
      { to: '/propiedades?tipo=departamento', label: t('nav.apartments'), end: false },
      { to: '/propiedades?tipo=ph', label: t('nav.ph'), end: false },
      { to: '/propiedades?tipo=casa', label: t('nav.houses'), end: false },
      { to: '/contacto', label: t('nav.contact'), end: true },
    ],
    [t],
  )

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setOpen(false))
    return () => window.cancelAnimationFrame(id)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const params = new URLSearchParams(location.search)
  const activeTipo = location.pathname === '/propiedades' ? (params.get('tipo') ?? '') : null

  const isActive = (to: string) => {
    const [path, qs] = to.split('?')
    if (location.pathname !== path) return false
    if (path !== '/propiedades') return true
    const tipo = qs ? (new URLSearchParams(qs).get('tipo') ?? '') : ''
    return tipo === activeTipo
  }

  return (
    <>
      <header
        className={clsx(
          'fixed inset-x-0 top-0 z-40 border-b-[3px] bg-ground/92 backdrop-blur-md transition-[border-color,box-shadow] duration-300',
          scrolled ? 'border-joint shadow-[0_10px_30px_-24px_rgb(31_42_42/0.5)]' : 'border-transparent',
        )}
      >
        <nav
          aria-label={t('nav.main')}
          className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10"
        >
          <Link to="/" aria-label={`${brand.name} — ${t('nav.home')}`} className="shrink-0">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  aria-current={isActive(to) ? 'page' : undefined}
                  className={clsx(
                    'relative inline-flex h-10 items-center px-3 text-[0.94rem] font-medium transition-colors',
                    isActive(to) ? 'text-ink' : 'text-ink-2 hover:text-ink',
                  )}
                >
                  {label}
                  <span
                    aria-hidden
                    className={clsx(
                      'absolute inset-x-3 -bottom-[3px] h-[3px] bg-marca transition-transform duration-300 ease-[var(--ease-settle)]',
                      isActive(to) ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            {juliaInHeader ? <HeaderJuliaControl className="w-36 sm:w-44" /> : null}
            <Link
              to="/propiedades?guardados=1"
              className="relative hidden h-10 items-center gap-1.5 px-2 text-ink-2 transition-colors hover:bg-sunk hover:text-ink sm:inline-flex"
              aria-label={t('nav.saved', { count: savedCount })}
              title={t('nav.saved', { count: savedCount })}
            >
              <HeartIcon className="h-[18px] w-[18px]" filled={savedCount > 0} />
              {savedCount > 0 ? <span className="plate text-[0.72rem] text-marca-ink">{savedCount}</span> : null}
            </Link>
            <div className="hidden items-center sm:flex">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
            <Link to="/contacto" className={buttonClass('primary', 'ml-2 hidden md:inline-flex')}>
              {t('nav.scheduleVisit')}
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? t('nav.closeMenu') : t('nav.openMenu')}</span>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 7h18M3 12h18M3 17h12" />}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        className={clsx(
          'fixed inset-x-0 bottom-0 top-16 z-30 flex flex-col overflow-y-auto bg-grafito text-on-dark transition-[opacity,visibility] duration-300 lg:hidden',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label={t('nav.mobile')} className="flex flex-col px-5 pt-6">
          {[{ to: '/', label: t('nav.home') }, ...navLinks, { to: '/propiedades?guardados=1', label: t('nav.saved', { count: savedCount }) }].map(
            ({ to, label }, i) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={clsx(
                  'flex items-baseline justify-between border-b border-white/10 py-4 text-[1.6rem] [font-stretch:115%] font-semibold tracking-tight transition-[transform,opacity] duration-500 ease-[var(--ease-settle)]',
                  open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
                )}
                style={{ transitionDelay: open ? `${i * 40}ms` : '0ms' }}
              >
                {label}
                <span aria-hidden className="plate text-xs text-on-dark-2">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </Link>
            ),
          )}
        </nav>
        <div className="mt-auto space-y-4 px-5 pb-8 pt-10">
          <Link to="/contacto" onClick={() => setOpen(false)} className={buttonClass('primary', 'w-full', { size: 'lg' })}>
            {t('nav.scheduleVisit')}
          </Link>
          <div className="flex items-center justify-between text-sm text-on-dark-2">
            <a href={`tel:${brand.phoneDisplay.replace(/[^+\d]/g, '')}`} className="nums hover:text-on-dark">
              {brand.phoneDisplay}
            </a>
            <div className="flex items-center">
              <LanguageSwitcher variant="mobile" />
              <ThemeToggle variant="mobile" />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
