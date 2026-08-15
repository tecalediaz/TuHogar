import gsap from 'gsap'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { brand } from '../../config/brand'
import { JULIA_VOICE_MODE } from '../../config/juliaVoice'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useTheme } from '../../context/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { headerNavTheme } from '../../lib/headerNavTheme'
import { HeaderJuliaControl } from './HeaderJuliaControl'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'

/** Píxeles de scroll para pasar de expandido a compacto (1:1 con el scroll, sin lag). */
const COMPACT_RANGE_PX = 72

function navLinkClass(isActive: boolean) {
  return clsx(
    'group relative flex h-full w-full items-center justify-center px-2.5 text-sm font-semibold antialiased transition-colors duration-300',
    isActive ? 'text-gold' : 'text-muted hover:text-carbon dark:hover:text-ivory',
  )
}

function navLinkFillClass(isActive: boolean) {
  return clsx(
    'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out',
    isActive
      ? 'bg-gold/12 opacity-100'
      : 'bg-sand group-hover:opacity-100 dark:bg-white/5',
  )
}

function compactMetrics() {
  const desktop = window.matchMedia('(min-width: 768px)').matches
  const wide = window.matchMedia('(min-width: 1024px)').matches

  if (desktop) {
    return {
      navHeight: [64, 48] as const,
      logoHeight: [36, 28] as const,
      logoPadX: [20, 14] as const,
      cellWidth: wide ? ([120, 104] as const) : ([108, 96] as const),
      linkFontSize: [14, 12] as const,
      iconCellWidth: [64, 48] as const,
      juliaCellWidth: wide ? ([152, 128] as const) : ([136, 116] as const),
      menuPadX: [16, 12] as const,
      menuIconSize: [20, 16] as const,
    } as const
  }

  return {
    navHeight: [56, 44] as const,
    logoHeight: [32, 26] as const,
    logoPadX: [16, 12] as const,
    cellWidth: [108, 96] as const,
    linkFontSize: [14, 12] as const,
    iconCellWidth: [56, 44] as const,
    juliaCellWidth: [120, 104] as const,
    menuPadX: [16, 12] as const,
    menuIconSize: [20, 16] as const,
  } as const
}

function lerpPair([from, to]: readonly [number, number], progress: number) {
  return gsap.utils.interpolate(from, to, progress)
}

export function Header() {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const navColors = headerNavTheme[theme]
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const logoWrapRef = useRef<HTMLDivElement | null>(null)
  const logoRef = useRef<HTMLImageElement | null>(null)
  const langCellRef = useRef<HTMLDivElement | null>(null)
  const themeCellRef = useRef<HTMLDivElement | null>(null)
  const juliaCellRef = useRef<HTMLDivElement | null>(null)
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)
  const menuIconRef = useRef<SVGSVGElement | null>(null)
  const navCellRefs = useRef<(HTMLDivElement | null)[]>([])
  const navLinkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const panel = useRef<HTMLDivElement | null>(null)
  const mobileLinks = useRef<HTMLElement | null>(null)
  const location = useLocation()
  const julia = useJuliaVoice()
  const juliaInHeader =
    JULIA_VOICE_MODE === 'realtime' && julia.conversation.active && location.pathname !== '/'

  const navLinks = useMemo(
    () =>
      [
        { to: '/', label: t('nav.home') },
        { to: '/propiedades', label: t('nav.properties') },
        { to: '/contacto', label: t('nav.contact') },
      ] as const,
    [t],
  )

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setOpen(false))
    return () => window.cancelAnimationFrame(id)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useLayoutEffect(() => {
    const header = headerRef.current
    const nav = navRef.current
    const logoWrap = logoWrapRef.current
    const logo = logoRef.current
    const langCell = langCellRef.current
    const themeCell = themeCellRef.current
    const juliaCell = juliaCellRef.current
    const menuBtn = menuBtnRef.current
    const menuIcon = menuIconRef.current
    const navCells = navCellRefs.current.filter(Boolean) as HTMLDivElement[]
    const links = navLinkRefs.current.filter(Boolean) as HTMLAnchorElement[]

    if (!header || !nav || !logoWrap || !logo) return

    const surfaceColor = theme === 'dark' ? 'rgb(17, 17, 17)' : 'rgb(255, 255, 255)'

    const applyAt = (progress: number) => {
      const m = compactMetrics()
      const pad = (pair: readonly [number, number]) => lerpPair(pair, progress)

      gsap.set(nav, { height: pad(m.navHeight) })
      gsap.set(logo, { height: pad(m.logoHeight) })
      gsap.set(logoWrap, { paddingLeft: pad(m.logoPadX), paddingRight: pad(m.logoPadX) })
      gsap.set(navCells, { width: pad(m.cellWidth) })
      gsap.set(links, { fontSize: pad(m.linkFontSize) })
      if (langCell) gsap.set(langCell, { width: pad(m.iconCellWidth) })
      if (themeCell) gsap.set(themeCell, { width: pad(m.iconCellWidth) })
      if (juliaCell) gsap.set(juliaCell, { width: pad(m.juliaCellWidth) })
      if (menuBtn) {
        gsap.set(menuBtn, { paddingLeft: pad(m.menuPadX), paddingRight: pad(m.menuPadX) })
      }
      if (menuIcon) {
        const size = pad(m.menuIconSize)
        gsap.set(menuIcon, { width: size, height: size })
      }
      gsap.set(header, {
        boxShadow: progress > 0.02 ? navColors.boxShadowScrolled : 'none',
        backgroundColor:
          progress > 0.02
            ? gsap.utils.interpolate(surfaceColor, navColors.backgroundColorScrolled, progress)
            : surfaceColor,
        backdropFilter: `blur(${pad([0, 12])}px)`,
        WebkitBackdropFilter: `blur(${pad([0, 12])}px)`,
      })
    }

    const scrollProgress = () => {
      if (reduced) return window.scrollY > COMPACT_RANGE_PX * 0.5 ? 1 : 0
      return Math.min(Math.max(window.scrollY / COMPACT_RANGE_PX, 0), 1)
    }

    let rafId = 0
    const tick = () => {
      rafId = 0
      applyAt(scrollProgress())
    }
    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(tick)
    }

    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', tick)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [reduced, navColors, theme, navLinks, juliaInHeader])

  useLayoutEffect(() => {
    const p = panel.current
    const l = mobileLinks.current
    if (!p || !l) return
    const q = gsap.utils.selector(l)
    if (!open) {
      gsap.set(p, { pointerEvents: 'none' })
      gsap.to(p, { autoAlpha: 0, duration: 0.3, ease: 'power2.inOut' })
      gsap.to(q('a'), { x: 20, opacity: 0, duration: 0.18, stagger: 0.03 })
      return
    }
    gsap.set(p, { pointerEvents: 'auto' })
    const tl = gsap.timeline()
    tl.to(p, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' })
    tl.fromTo(
      q('a'),
      { x: 32, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power3.out' },
      '-=0.15',
    )
    return () => {
      tl.kill()
    }
  }, [open])

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-40 bg-surface">
        <nav
          ref={navRef}
          aria-label={t('nav.main')}
          className="mx-auto flex max-w-7xl items-stretch justify-between px-4 md:px-8"
        >
          <div ref={logoWrapRef} className="flex items-center justify-center">
            <Link to="/" className="flex items-center">
              <img
                ref={logoRef}
                src={brand.assets.logo}
                alt={brand.name}
                className="h-auto w-auto"
              />
            </Link>
          </div>

          <div className="hidden h-full flex-1 items-stretch justify-center gap-px md:flex">
            {navLinks.map(({ to, label }, index) => (
              <div
                key={to}
                ref={(el) => {
                  navCellRefs.current[index] = el
                }}
                className="h-full w-[7.5rem]"
              >
                <NavLink
                  ref={(el) => {
                    navLinkRefs.current[index] = el
                  }}
                  to={to}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  {({ isActive }) => (
                    <>
                      <span aria-hidden className={navLinkFillClass(isActive)} />
                      <span className="relative">{label}</span>
                    </>
                  )}
                </NavLink>
              </div>
            ))}
          </div>

          <div className="hidden h-full items-stretch gap-px md:flex">
            {juliaInHeader ? (
              <div ref={juliaCellRef} className="flex h-full w-[8.5rem] shrink-0 items-center px-1 lg:w-[9.5rem]">
                <HeaderJuliaControl className="w-full" />
              </div>
            ) : (
              <>
                <div ref={langCellRef} className="flex h-full w-16 shrink-0 items-stretch justify-center">
                  <LanguageSwitcher variant="cell" />
                </div>

                <div ref={themeCellRef} className="flex h-full w-16 shrink-0 items-stretch justify-center">
                  <ThemeToggle variant="cell" />
                </div>
              </>
            )}
          </div>

          <div className="flex h-full items-stretch md:hidden">
            {juliaInHeader ? (
              <div className="flex h-full w-[7.5rem] shrink-0 items-center px-1">
                <HeaderJuliaControl className="w-full" />
              </div>
            ) : null}
            <button
              ref={menuBtnRef}
              type="button"
              className="inline-flex h-full items-center justify-center px-4 text-carbon dark:text-carbon"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? t('nav.closeMenu') : t('nav.openMenu')}</span>
              <svg
                ref={menuIconRef}
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden
              >
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        ref={panel}
        className="fixed inset-0 z-50 flex flex-col bg-ink/96 px-6 py-8 text-ivory backdrop-blur-md md:hidden"
        style={{ opacity: 0, visibility: 'hidden' }}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between gap-4">
          <img src={brand.assets.logo} alt={brand.name} className="h-9 w-auto" />
          <div className="inline-flex h-10 items-stretch">
            <div className="w-10">
              <LanguageSwitcher variant="mobile" />
            </div>
            <div className="w-10">
              <ThemeToggle variant="mobile" />
            </div>
            <button
              type="button"
              className="px-4 text-sm font-semibold transition hover:bg-white/10"
              onClick={() => setOpen(false)}
            >
              {t('nav.close')}
            </button>
          </div>
        </div>

        <nav ref={mobileLinks} className="mt-12 flex flex-1 flex-col gap-1" aria-label={t('nav.mobile')}>
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'px-4 py-4 font-display text-2xl transition-colors',
                  isActive
                    ? 'bg-gold/12 font-bold text-gold'
                    : 'text-ivory/85 hover:bg-white/5 hover:text-ivory',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  )
}
