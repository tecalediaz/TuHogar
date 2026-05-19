import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import clsx from 'clsx'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

function Counter({
  value,
  prefix = '',
  suffix = '',
  reduced,
}: {
  value: number
  prefix?: string
  suffix?: string
  reduced: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.textContent = `${prefix}${value}${suffix}`
      return
    }
    const obj = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        v: value,
        duration: 2.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(obj.v)}${suffix}`
        },
      })
    }, el)
    return () => ctx.revert()
  }, [prefix, reduced, suffix, value])

  return (
    <span ref={ref}>
      {prefix}0{suffix}
    </span>
  )
}

function StatBlock({
  stat,
  reduced,
  marquee,
}: {
  stat: { id: string; value: number; prefix: string; suffix: string; label: string }
  reduced: boolean
  marquee?: boolean
}) {
  return (
    <div
      data-stat
      className={clsx(
        marquee ? 'w-[min(48vw,180px)] shrink-0 space-y-1' : 'space-y-2',
      )}
    >
      <p className={clsx('font-display text-gold', marquee ? 'text-4xl' : 'text-5xl md:text-6xl')}>
        <Counter
          value={stat.value}
          prefix={stat.prefix}
          suffix={stat.suffix}
          reduced={reduced}
        />
      </p>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">{stat.label}</p>
    </div>
  )
}

export function StatsSection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)

  const stats = useMemo(
    () => [
      { id: 'alquileres', value: 500, prefix: '+', suffix: '', label: t('stats.rentals') },
      { id: 'mercado', value: 15, prefix: '', suffix: t('stats.yearsSuffix'), label: t('stats.market') },
      { id: 'satisfaccion', value: 98, prefix: '', suffix: '%', label: t('stats.satisfaction') },
    ],
    [t],
  )

  useLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-stat]'),
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [reduced])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track || reduced) return

    const mm = gsap.matchMedia()
    mm.add('(max-width: 767px)', () => {
      const loop = track.querySelector<HTMLElement>('[data-marquee-loop]')
      if (!loop) return

      const half = loop.scrollWidth / 2
      const tween = gsap.fromTo(
        loop,
        { x: 0 },
        {
          x: -half,
          duration: 18,
          ease: 'none',
          repeat: -1,
        },
      )

      return () => {
        tween.kill()
        gsap.set(loop, { x: 0 })
      }
    })

    return () => mm.revert()
  }, [reduced])

  const marqueeItems = [...stats, ...stats]

  return (
    <section ref={root} className="border-y border-black/5 bg-cream py-8 md:py-20">
      <div
        className="overflow-hidden md:hidden"
        aria-label={t('stats.aria')}
        aria-live="off"
      >
        <div ref={trackRef} className="relative">
          <div
            data-marquee-loop
            className="flex w-max gap-5 px-3 will-change-transform"
          >
            {marqueeItems.map((stat, i) => (
              <StatBlock key={`${stat.id}-${i}`} stat={stat} reduced={reduced} marquee />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto hidden max-w-7xl gap-10 px-4 md:grid md:grid-cols-3 md:px-8">
        {stats.map((stat) => (
          <StatBlock key={stat.id} stat={stat} reduced={reduced} />
        ))}
      </div>
    </section>
  )
}
