import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useTypewriter } from '../../hooks/useTypewriter'

export function HeroTypewriterTitle() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const titleLead = t('hero.titleLead')
  const titleAccent = t('hero.titleAccent')
  const full = `${titleLead} ${titleAccent}`
  const split = titleLead.length

  const { count, done } = useTypewriter(full, { enabled: !reduced })

  const typedLead = full.slice(0, Math.min(count, split))
  const showSpace = count > split
  const typedAccent = count > split + 1 ? full.slice(split + 1, count) : ''

  return (
    <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-ivory sm:text-5xl lg:text-6xl">
      <span aria-hidden="true">
        <span>{typedLead}</span>
        {showSpace ? ' ' : null}
        {typedAccent ? <span className="text-gold">{typedAccent}</span> : null}
        {!done ? (
          <span
            className={clsx(
              'ml-0.5 inline-block w-[2px] bg-gold sm:w-[3px]',
              'animate-[hero-cursor_0.85s_steps(1)_infinite]',
            )}
            style={{ height: '0.82em', verticalAlign: '-0.06em' }}
          />
        ) : null}
      </span>
      <span className="sr-only">{full}</span>
    </h1>
  )
}
