import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../lib/buttonClass'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export function CtaSection() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement | null>(null)
  const btn = useRef<HTMLAnchorElement | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = root.current
    const b = btn.current
    if (!el || !b || reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-cta]'),
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      )
      gsap.to(b, {
        boxShadow: '0 0 0 6px rgba(250,246,240,0.45)',
        repeat: -1,
        yoyo: true,
        duration: 1.6,
        ease: 'sine.inOut',
      })
    }, el)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} className="bg-cream py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gold px-8 py-14 text-cream shadow-[0_40px_120px_-50px_rgba(212,160,23,0.55)] md:px-16 md:py-16">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-cream/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-carbon/10 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-4">
              <h2 data-cta className="font-display text-4xl leading-tight text-carbon md:text-5xl">
                {t('cta.title')}
              </h2>
              <p data-cta className="max-w-xl text-cream/90">
                {t('cta.body')}
              </p>
            </div>
            <div data-cta className="flex flex-wrap gap-4 lg:justify-end">
              <Link ref={btn} to="/contacto" className={buttonClass('secondary', 'px-8 py-3 text-base')}>
                {t('cta.primary')}
              </Link>
              <Link
                to="/propiedades"
                className={buttonClass('outline', 'border-cream/40 bg-transparent px-8 py-3 text-base text-cream hover:bg-cream/10')}
              >
                {t('cta.secondary')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
