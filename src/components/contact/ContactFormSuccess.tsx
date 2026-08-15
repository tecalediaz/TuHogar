import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Button } from '../ui/Button'

export function FieldCompleteBadge({ visible }: { visible: boolean }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute right-2 z-[1] flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gold/15 text-gold transition-all duration-500 sm:right-3 sm:h-7 sm:w-7 ${
        // Centro del control: label text-sm (lh 1.25rem) + gap-1.5 + mitad de min-h-11
        'top-[calc(1.25rem+0.375rem+1.375rem)]'
      } ${visible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none">
        <path
          d="M4 8.5L6.5 11L12 5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

type SubmitStep = 'validating' | 'sending' | 'confirming'

const STEPS: SubmitStep[] = ['validating', 'sending', 'confirming']

export function ContactSubmitProgress({ activeStep }: { activeStep: SubmitStep | null }) {
  const { t } = useTranslation()
  const stepIndex = activeStep ? STEPS.indexOf(activeStep) : -1

  const labels: Record<SubmitStep, string> = {
    validating: t('contact.progress.validating'),
    sending: t('contact.progress.sending'),
    confirming: t('contact.progress.confirming'),
  }

  return (
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-3xl bg-surface/92 px-4 py-6 backdrop-blur-sm sm:px-8 sm:py-10"
      role="status"
      aria-live="polite"
    >
      <p className="mb-5 text-center font-display text-xl leading-snug text-carbon sm:mb-8 sm:text-2xl md:text-3xl">
        {t('contact.progress.title')}
      </p>
      <ol className="w-full max-w-xs space-y-2.5 sm:space-y-4">
        {STEPS.map((step, i) => {
          const done = stepIndex > i
          const current = stepIndex === i
          return (
            <li
              key={step}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition-all duration-500 sm:gap-4 sm:px-4 sm:py-3 ${
                done
                  ? 'border-gold/30 bg-gold/5'
                  : current
                    ? 'border-gold/50 bg-gold/10 shadow-sm'
                    : 'border-edge bg-cream/50 opacity-60'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-500 sm:h-9 sm:w-9 sm:text-sm ${
                  done ? 'bg-gold text-carbon' : current ? 'bg-gold/20 text-gold' : 'bg-sand text-muted'
                }`}
              >
                {done ? (
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                    <path
                      d="M4 8.5L6.5 11L12 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={`min-w-0 flex-1 text-left text-xs font-medium leading-snug sm:text-sm ${current || done ? 'text-carbon' : 'text-muted'}`}
              >
                {labels[step]}
              </span>
              {current ? (
                <span className="ml-auto flex gap-1" aria-hidden>
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold"
                      style={{ animationDelay: `${dot * 150}ms` }}
                    />
                  ))}
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function ContactSuccessOverlay({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)
  const checkRef = useRef<SVGPathElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const circle = circleRef.current
    const check = checkRef.current
    const content = contentRef.current
    if (!root || !circle || !check || !content) return

    if (reduced) {
      gsap.set([circle, check, content.children], { clearProps: 'all' })
      return
    }

    const circumference = 2 * Math.PI * 44
    gsap.set(root, { opacity: 0 })
    gsap.set(circle, { strokeDasharray: circumference, strokeDashoffset: circumference })
    gsap.set(check, { strokeDasharray: 48, strokeDashoffset: 48 })
    gsap.set(content.children, { opacity: 0, y: 16 })

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.to(root, { opacity: 1, duration: 0.35 })
      .to(circle, { strokeDashoffset: 0, duration: 0.7 }, 0.1)
      .to(check, { strokeDashoffset: 0, duration: 0.45 }, '-=0.25')
      .to(content.children, { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 }, '-=0.2')

    return () => {
      tl.kill()
    }
  }, [reduced])

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-surface/95 px-4 py-8 text-center backdrop-blur-md sm:px-8 sm:py-12"
      role="status"
      aria-live="polite"
    >
      <div className="relative mb-4 h-20 w-20 text-gold sm:mb-6 sm:h-28 sm:w-28" aria-hidden>
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <circle
            ref={circleRef}
            cx="48"
            cy="48"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="text-gold"
            transform="rotate(-90 48 48)"
          />
          <path
            ref={checkRef}
            d="M28 49 L42 63 L68 35"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {!reduced ? (
          <span
            className="pointer-events-none absolute inset-0 rounded-full bg-gold/10 motion-safe:animate-ping"
            style={{ animationDuration: '2s' }}
          />
        ) : null}
      </div>

      <div ref={contentRef} className="w-full max-w-sm space-y-2.5 sm:space-y-3">
        <h2 className="font-display text-2xl text-carbon sm:text-3xl md:text-4xl">{t('contact.successTitle')}</h2>
        <p className="text-sm text-muted sm:text-base">{t('contact.successSubtitle')}</p>
        <p className="text-sm text-muted/90">{t('contact.successNote')}</p>
        <Button type="button" className="mt-4 w-full justify-center py-3" onClick={onClose}>
          {t('contact.successClose')}
        </Button>
      </div>
    </div>
  )
}
