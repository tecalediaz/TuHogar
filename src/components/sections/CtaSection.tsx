import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../lib/buttonClass'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export function CtaSection() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return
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
    }, el)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      id="tour-cta"
      ref={root}
      className="scroll-mt-24 border-b border-edge bg-gold py-16 text-ivory md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-4">
              <h2 data-cta className="font-display text-4xl leading-tight text-ink md:text-5xl">
                {t('cta.title')}
              </h2>
              <p data-cta className="max-w-xl text-ink/80">
                {t('cta.body')}
              </p>
            </div>
            <div data-cta className="inline-flex w-full flex-nowrap lg:ml-auto lg:w-auto">
              <Link
                to="/contacto"
                className={buttonClass(
                  'secondary',
                  'flex-1 border border-ink px-4 py-3.5 text-center text-sm sm:flex-none sm:px-8 md:text-base',
                  { square: true },
                )}
              >
                {t('cta.primary')}
              </Link>
              <Link
                to="/propiedades"
                className={buttonClass(
                  'outline',
                  'flex-1 border border-l-0 border-ink/40 !bg-transparent px-4 py-3.5 text-center text-sm !text-ink hover:border-ink/60 hover:!bg-ink/10 sm:flex-none sm:px-8 md:text-base dark:hover:!bg-ink/10',
                  { square: true },
                )}
              >
                {t('cta.secondary')}
              </Link>
            </div>
        </div>
      </div>
    </section>
  )
}
