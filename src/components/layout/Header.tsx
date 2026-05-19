import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { buttonClass } from '../../lib/buttonClass'
import { brand } from '../../config/brand'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { LanguageSwitcher } from './LanguageSwitcher'

gsap.registerPlugin(ScrollTrigger)

function navLinkClass(compact: boolean, isActive: boolean) {
  return clsx(
    'rounded-full text-sm font-semibold antialiased transition-[color,background-color,padding] duration-300',
    compact ? 'px-3.5 py-2' : 'px-4 py-2',
    isActive ? 'bg-sand text-carbon' : 'text-muted hover:bg-sand/70 hover:text-carbon',
  )
}

export function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const shellRef = useRef<HTMLDivElement | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const logoRef = useRef<HTMLImageElement | null>(null)
  const ctaRef = useRef<HTMLAnchorElement | null>(null)
  const panel = useRef<HTMLDivElement | null>(null)
  const mobileLinks = useRef<HTMLElement | null>(null)
  const compactRef = useRef(false)
  const location = useLocation()
  const reduced = useReducedMotion()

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
    ScrollTrigger.refresh()
    return () => window.cancelAnimationFrame(id)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useLayoutEffect(() => {
    const shell = shellRef.current
    const nav = navRef.current
    if (!shell || !nav) return

    const setCompactState = (value: boolean) => {
      if (compactRef.current === value) return
      compactRef.current = value
      setCompact(value)
    }

    if (reduced) {
      const applyReduced = (scrolled: boolean) => {
        setCompactState(scrolled)
        gsap.set(shell, { paddingTop: scrolled ? 10 : 14 })
        gsap.set(nav, {
          paddingTop: scrolled ? 10 : 12,
          paddingBottom: scrolled ? 10 : 12,
          paddingLeft: scrolled ? 16 : 18,
          paddingRight: scrolled ? 16 : 18,
          boxShadow: scrolled
            ? '0 8px 32px -12px rgba(28,28,28,0.22)'
            : '0 4px 20px -8px rgba(28,28,28,0.12)',
          borderColor: scrolled ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0)',
          backgroundColor: scrolled ? 'rgba(250,246,240,0.8)' : 'rgba(250,246,240,0.7)',
        })
      }
      const onScroll = () => applyReduced(window.scrollY > 72)
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }

    const ctx = gsap.context(() => {
      gsap.set(nav, {
        paddingTop: 12,
        paddingBottom: 12,
        paddingLeft: 18,
        paddingRight: 18,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: 'rgba(0,0,0,0)',
        backgroundColor: 'rgba(250,246,240,0.7)',
        boxShadow: '0 4px 20px -8px rgba(28,28,28,0.12)',
        transformOrigin: 'center top',
      })
      gsap.set(shell, { paddingTop: 14 })
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: '+=140',
          scrub: 0.45,
          onUpdate: (self) => setCompactState(self.progress > 0.82),
        },
      })

      tl.to(shell, { paddingTop: 10, ease: 'none' }, 0)
        .to(
          nav,
          {
            paddingTop: 10,
            paddingBottom: 10,
            paddingLeft: 16,
            paddingRight: 16,
            borderColor: 'rgba(0,0,0,0.05)',
            backgroundColor: 'rgba(250,246,240,0.82)',
            boxShadow: '0 10px 36px -14px rgba(28,28,28,0.28)',
            ease: 'none',
          },
          0,
        )
    }, shell)

    return () => ctx.revert()
  }, [reduced])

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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <div ref={shellRef} className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav
            ref={navRef}
            aria-label={t('nav.main')}
            className="pointer-events-auto grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-full backdrop-blur-sm md:backdrop-blur-md"
          >
            <Link to="/" className="flex shrink-0 items-center">
              <img
                ref={logoRef}
                src={brand.assets.logo}
                alt={brand.name}
                className={clsx(
                  'w-auto transition-[height] duration-300',
                  compact ? 'h-8 sm:h-8' : 'h-8 sm:h-9',
                )}
              />
            </Link>

            <div className="hidden justify-center md:flex">
              <div className="flex items-center gap-0.5">
                {navLinks.map(({ to, label }) => (
                  <NavLink key={to} to={to} className={({ isActive }) => navLinkClass(compact, isActive)}>
                    {label}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <div className="hidden md:block">
                <LanguageSwitcher />
              </div>
              <Link
                ref={ctaRef}
                to="/contacto"
                className={clsx(
                  buttonClass('primary'),
                  'hidden md:inline-flex',
                  compact ? 'px-4 py-2.5 text-sm' : 'px-5 py-2.5 text-sm',
                )}
              >
                {t('nav.consult')}
              </Link>
              <button
                type="button"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-cream/90 text-carbon md:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen((v) => !v)}
              >
                <span className="sr-only">{open ? t('nav.closeMenu') : t('nav.openMenu')}</span>
                <svg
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
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={panel}
        className="fixed inset-0 z-50 flex flex-col bg-carbon/96 px-6 py-8 text-cream backdrop-blur-md md:hidden"
        style={{ opacity: 0, visibility: 'hidden' }}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between gap-4">
          <img src={brand.assets.isotipoLight} alt={brand.name} className="h-9 w-auto" />
          <div className="flex items-center gap-3">
            <LanguageSwitcher variant="mobile" />
            <button
              type="button"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold"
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
                  'rounded-2xl px-4 py-4 font-display text-2xl transition-colors',
                  isActive ? 'bg-white/10 text-gold' : 'text-cream hover:bg-white/5',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/contacto"
          onClick={() => setOpen(false)}
          className={buttonClass('primary', 'w-full justify-center py-3.5 text-base')}
        >
          {t('nav.consultNow')}
        </Link>
      </div>
    </>
  )
}
