import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const STEP_KEYS = ['0', '1', '2'] as const

export function HowItWorksSection() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement | null>(null)
  const line = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = root.current
    const ln = line.current
    if (!el || !ln || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-step]'),
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        ln,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top',
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            end: 'bottom 60%',
            scrub: true,
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} className="bg-cream py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <header className="mb-14 max-w-3xl">
          <h2 className="font-display text-4xl text-carbon md:text-5xl">{t('howItWorks.title')}</h2>
        </header>
        <div className="relative grid gap-10 md:grid-cols-3">
          <div
            ref={line}
            className="pointer-events-none absolute left-[18px] top-2 hidden h-[calc(100%-2rem)] w-px bg-gradient-to-b from-gold via-chocolate to-gold/30 md:block"
            aria-hidden
          />
          {STEP_KEYS.map((key, i) => (
            <article key={key} data-step className="relative rounded-3xl border border-black/5 bg-surface p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-lg font-display text-cream">
                  {i + 1}
                </span>
                <h3 className="font-display text-2xl text-carbon">{t(`howItWorks.steps.${key}.title`)}</h3>
              </div>
              <p className="text-muted">{t(`howItWorks.steps.${key}.body`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
