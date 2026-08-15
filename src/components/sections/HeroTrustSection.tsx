import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Panorama360Viewer } from '../panorama/Panorama360Viewer'
import { useGsapReveal } from '../../hooks/useGsapReveal'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const PANORAMA_SRC = '/panoramas/interior-360.jpg'

function ExploreIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" aria-hidden>
      <path
        d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2M21 3l-3 3M21 3h-4M21 3v4"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HeroTrustSection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const sectionRef = useGsapReveal<HTMLElement>({ y: 40, stagger: 0.12 })
  const containerRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    const flash = flashRef.current
    if (!container || !flash || reduced) return

    gsap.set(flash, { opacity: 0 })

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top 82%',
            once: true,
          },
        })
        .to(flash, { opacity: 1, duration: 0.55, ease: 'power2.out' })
        .to(flash, { opacity: 0, duration: 0.85, ease: 'power2.in' }, '+=0.2')
    }, container)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      id="tour-360"
      ref={sectionRef}
      aria-labelledby="hero-trust-heading"
      className="scroll-mt-20 border-b border-edge bg-ink"
    >
      <div ref={containerRef} className="relative h-[min(74vh,720px)] w-full">
        <Panorama360Viewer
          src={PANORAMA_SRC}
          className="absolute inset-0"
          ariaLabel={t('hero.trust.aria')}
        />

        <div
          ref={flashRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center select-none"
        >
          <span className="font-display text-[clamp(7rem,40vw,15rem)] leading-none tracking-tighter text-ivory">
            360
          </span>
        </div>

        <div className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-ink/92 via-ink/20 to-ink/50" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[7]">
          <div className="mx-auto max-w-7xl px-5 pb-8 pt-28 md:px-8 md:pb-10 md:pt-36">
            <div className="max-w-xl">
              <h2
                id="hero-trust-heading"
                data-reveal
                className="font-display text-[clamp(1.75rem,5vw,3rem)] leading-[1.08] text-ivory"
              >
                {t('hero.trust.headline')}
              </h2>
              <p
                data-reveal
                className="mt-3 max-w-lg text-sm leading-relaxed text-ivory/78 md:text-base"
              >
                {t('hero.trust.subline')}
              </p>
              <p
                data-reveal
                className="mt-5 flex items-center gap-2 text-xs font-medium text-ivory/55 md:text-sm"
              >
                <ExploreIcon />
                {t('hero.trust.hint')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
