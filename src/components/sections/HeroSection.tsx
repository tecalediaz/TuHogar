import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../lib/buttonClass'
import { Magnetic } from '../ui/Magnetic'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const heroImg = '/flat-lay-real-estate-concept.jpg'

export function HeroSection() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement | null>(null)
  const media = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = root.current
    const m = media.current
    if (!el) return

    const ctx = gsap.context(() => {
      const parts = el.querySelectorAll<HTMLElement>('[data-hero]')
      if (reduced) {
        gsap.set(parts, { opacity: 1, y: 0, scale: 1 })
        return
      }

      gsap.set(parts, { opacity: 0, y: 56 })
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.to(parts, { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, 0.15)
      tl.fromTo(
        m,
        { scale: 1.12, y: 24 },
        { scale: 1, y: 0, duration: 1.25, ease: 'power3.out' },
        0,
      )

      if (m) {
        gsap.to(m, {
          y: -36,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }
    }, el)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={root}
      className="relative -mt-[8.25rem] overflow-hidden bg-sand pt-[8.25rem] sm:-mt-[8.5rem] sm:pt-[8.5rem] md:-mt-32 md:pt-32"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-4 md:px-8 md:pt-6 lg:grid-cols-2 lg:gap-16 lg:pb-24 lg:pt-8">
        <div className="relative z-10 space-y-8">
          <h1 className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-chocolate sm:text-5xl lg:text-6xl">
            <span data-hero className="block">
              {t('hero.title1')}
            </span>
            <span data-hero className="block font-bold text-gold">
              {t('hero.title2')}
            </span>
          </h1>
          <p data-hero className="max-w-xl text-lg text-muted">
            {t('hero.subtitle')}
          </p>
          <div data-hero className="flex flex-wrap gap-4">
            <Magnetic>
              <Link to="/propiedades" className={buttonClass('primary', 'px-8 py-3 text-base')}>
                {t('hero.ctaProperties')}
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to="/contacto" className={buttonClass('outline', 'px-8 py-3 text-base')}>
                {t('hero.ctaContact')}
              </Link>
            </Magnetic>
          </div>
        </div>

        <div ref={media} className="relative">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gold/15 blur-3xl" />
          <div className="absolute -bottom-16 -right-6 h-52 w-52 rounded-full bg-chocolate/20 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2rem] ring-1 ring-edge-strong shadow-[0_40px_120px_-50px_rgba(60,47,47,0.65)]">
            <div className="aspect-[4/5] w-full sm:aspect-[5/6]">
              <img
                src={heroImg}
                alt={t('hero.imageAlt')}
                className="h-full w-full object-cover object-[55%_45%]"
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-ink/25 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}
