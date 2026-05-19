import gsap from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const ITEM_KEYS = ['0', '1', '2', '3'] as const

const AVATARS = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
] as const

export function TestimonialsSection() {
  const { t } = useTranslation()
  const [i, setI] = useState(0)
  const reduced = useReducedMotion()
  const card = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => {
      setI((v) => (v + 1) % ITEM_KEYS.length)
    }, 5200)
    return () => window.clearInterval(id)
  }, [reduced])

  useLayoutEffect(() => {
    const el = card.current
    if (!el || reduced) return
    gsap.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' })
  }, [i, reduced])

  const key = ITEM_KEYS[i]!

  return (
    <section className="bg-sand py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        <header className="mb-10 text-center">
          <h2 className="font-display text-4xl text-carbon md:text-5xl">{t('testimonials.title')}</h2>
        </header>
        <div
          ref={card}
          className="mx-auto rounded-[2rem] bg-surface p-10 text-center shadow-[0_30px_90px_-50px_rgba(60,47,47,0.55)] ring-1 ring-black/5 md:p-14"
        >
          <img
            src={AVATARS[i]}
            alt=""
            className="mx-auto h-16 w-16 rounded-full object-cover ring-4 ring-cream"
            loading="lazy"
          />
          <p className="mt-8 font-display text-2xl leading-relaxed text-carbon md:text-3xl">
            “{t(`testimonials.items.${key}.quote`)}”
          </p>
          <div className="mt-8 space-y-1">
            <p className="text-sm font-semibold text-carbon">{t(`testimonials.items.${key}.name`)}</p>
            <p className="text-xs uppercase tracking-wider text-muted">{t(`testimonials.items.${key}.role`)}</p>
          </div>
          <div className="mt-10 flex justify-center gap-2">
            {ITEM_KEYS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={t('testimonials.view', { n: idx + 1 })}
                onClick={() => setI(idx)}
                className={[
                  'h-2.5 w-2.5 rounded-full transition',
                  idx === i ? 'bg-gold' : 'bg-gold/25 hover:bg-gold/50',
                ].join(' ')}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
