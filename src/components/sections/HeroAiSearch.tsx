import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { properties } from '../../data/properties'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { useRotatingText } from '../../hooks/useRotatingText'
import { formatPriceArs } from '../../lib/format'
import { PropertyTiltImage } from '../property/PropertyTiltImage'
import type { Property } from '../../types/property'
import { HeroVoiceButton, type HeroVoiceConversation } from './HeroVoiceButton'

const DEBOUNCE_MS = 450
const MIN_QUERY_LENGTH = 2
const MAX_RESULTS = 4

const TYPE_SEARCH_ALIASES: Record<Property['type'], string> = {
  departamento: 'departamento depto apartment apartamento',
  casa: 'casa house hogar',
  hotel: 'hotel hoteles suite habitacion',
  cabana: 'cabana cabaña cabin refugio',
}

function matchesQuery(property: Property, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return false
  const hay =
    `${property.title} ${property.zone} ${property.type} ${TYPE_SEARCH_ALIASES[property.type]}`.toLowerCase()
  return q.split(/\s+/).every((token) => hay.includes(token))
}

function HeroAiResult({ property }: { property: Property }) {
  const { i18n } = useTranslation()
  const localized = useLocalizedProperty(property)

  return (
    <Link
      to={`/propiedades/${property.slug}`}
      className="grid w-full grid-cols-[4.5rem_1fr_auto] items-center gap-4 px-4 py-3 transition hover:bg-sand/60 sm:px-5 dark:hover:bg-white/5"
    >
      <PropertyTiltImage
        src={property.images[0]}
        className="aspect-square w-full"
        maxTilt={6}
      />
      <div className="min-w-0">
        <p className="truncate font-display text-base text-carbon">{localized?.title}</p>
        <p className="text-xs text-muted">
          {property.zone} · {property.rooms} amb · {property.sqm} m²
        </p>
      </div>
      <span className="shrink-0 font-display text-sm text-gold">
        {formatPriceArs(property.price, i18n.language)}
      </span>
    </Link>
  )
}

export function HeroAiSearch() {
  const { t } = useTranslation()
  const placeholders = t('hero.julia.placeholders', { returnObjects: true }) as string[]
  const rotatingPlaceholder = useRotatingText(placeholders, { interval: 3400 })
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [results, setResults] = useState<Property[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [voiceConversation, setVoiceConversation] = useState<HeroVoiceConversation>({
    active: false,
    phase: 'idle',
    listening: false,
    heard: '',
    errorKey: '',
  })
  const debounceRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const voiceCancelRef = useRef<(() => void) | null>(null)
  const voiceRetryRef = useRef<(() => void) | null>(null)

  const closeVoiceConversation = useCallback(() => {
    voiceCancelRef.current?.()
    setVoiceOpen(false)
    setVoiceConversation({
      active: false,
      phase: 'idle',
      listening: false,
      heard: '',
      errorKey: '',
    })
  }, [])

  const voiceActive = voiceOpen
  const showPlaceholder = !voiceActive && !query && !focused
  const hasTypedEnough = query.trim().length >= MIN_QUERY_LENGTH

  const dismiss = useCallback(() => {
    window.clearTimeout(debounceRef.current)
    setQuery('')
    setResults([])
    setHasSearched(false)
    setThinking(false)
    setFocused(false)
    inputRef.current?.blur()
  }, [])

  useEffect(() => {
    window.clearTimeout(debounceRef.current)

    if (!hasTypedEnough) {
      setThinking(false)
      setResults([])
      setHasSearched(false)
      return
    }

    setThinking(true)
    debounceRef.current = window.setTimeout(() => {
      const found = properties.filter((p) => matchesQuery(p, query)).slice(0, MAX_RESULTS)
      setResults(found)
      setThinking(false)
      setHasSearched(true)
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(debounceRef.current)
  }, [query, hasTypedEnough])

  useEffect(() => {
    if (!hasSearched && !thinking) return

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) dismiss()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [dismiss, hasSearched, thinking])

  useEffect(() => {
    if (!voiceActive) return

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeVoiceConversation()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeVoiceConversation()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [closeVoiceConversation, voiceActive])

  const handleVoiceConversationChange = useCallback((state: HeroVoiceConversation) => {
    setVoiceConversation(state)
    if (state.active) {
      setFocused(false)
      inputRef.current?.blur()
    }
  }, [])

  const panelOpen = !voiceActive && (hasTypedEnough || thinking || hasSearched)
  const showResultsBody = !voiceActive && hasTypedEnough && (thinking || hasSearched)

  return (
    <div ref={rootRef} className="relative z-50 mx-auto w-full max-w-2xl">
      <div className="mb-3 flex items-center gap-2.5 text-sm text-ivory/75">
        <JuliaNameTag name={t('hero.julia.name')} />
        <span className="text-xs uppercase tracking-wider text-ivory/60">{t('hero.julia.badge')}</span>
      </div>

      <div className="flex items-stretch gap-2 sm:gap-3">
        <div
          className={clsx(
            'relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/15 bg-surface/95 backdrop-blur-md transition-shadow',
            panelOpen && 'shadow-[0_16px_48px_-20px_rgb(0_0_0/0.55)]',
            voiceActive && 'border-gold/40 shadow-[0_16px_48px_-20px_rgb(0_0_0/0.55)] ring-1 ring-gold/25',
          )}
        >
        {voiceActive ? (
          <HeroVoiceSearchPanel
            conversation={voiceConversation}
            onClose={closeVoiceConversation}
            onRetry={() => voiceRetryRef.current?.()}
          />
        ) : (
          <label className="relative flex items-center gap-3 px-4 py-3.5 sm:px-5">
            <span className="sr-only">{t('hero.searchAria')}</span>
            <PersonIcon />
            <div className="relative min-w-0 flex-1">
              {showPlaceholder ? (
                <span
                  key={rotatingPlaceholder}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 truncate text-muted animate-[hero-placeholder_0.45s_ease-out]"
                >
                  {rotatingPlaceholder}
                </span>
              ) : null}
              <input
                ref={inputRef}
                type="text"
                role="searchbox"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                className="w-full bg-transparent text-carbon outline-none placeholder:text-transparent"
                autoComplete="off"
              />
            </div>
            {query ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={dismiss}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-muted transition hover:text-carbon"
                aria-label={t('hero.julia.clear')}
              >
                <CloseIcon />
              </button>
            ) : null}
          </label>
        )}

        {showResultsBody ? (
          <div
            className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[min(22rem,55vh)] overflow-y-auto rounded-2xl border border-white/15 bg-surface/98 shadow-[0_20px_50px_-16px_rgb(0_0_0/0.55)] backdrop-blur-md"
            onMouseDown={(e) => e.preventDefault()}
          >
            <div className="px-4 py-3 sm:px-5">
              <p className="flex items-center gap-2 text-sm text-muted">
                {thinking ? (
                  <>
                    <ThinkingDots />
                    {t('hero.julia.thinking')}
                  </>
                ) : hasSearched && results.length === 0 ? (
                  t('hero.julia.noResults')
                ) : (
                  t('hero.julia.resultsLead', { count: results.length })
                )}
              </p>
            </div>

            {results.length > 0 ? (
              <div className="divide-y divide-edge border-t border-edge">
                {results.map((p) => (
                  <HeroAiResult key={p.id} property={p} />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        </div>

        <HeroVoiceButton
          open={voiceOpen}
          onOpenChange={setVoiceOpen}
          onConversationChange={handleVoiceConversationChange}
          cancelRef={voiceCancelRef}
          retryRef={voiceRetryRef}
        />
      </div>
    </div>
  )
}

function JuliaNameTag({ name }: { name: string }) {
  return (
    <span className="hero-ai-name-tag">
      <span className="hero-ai-name-tag__ring" aria-hidden />
      <span className="hero-ai-name-tag__label">{name}</span>
    </span>
  )
}

function PersonIcon() {
  return (
    <svg aria-hidden className="h-5 w-5 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

function ThinkingDots() {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-gold animate-[hero-dot_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}

const VOICE_BAR_COUNT = 14
const LISTEN_COUNTDOWN_SEC = 3

function useListenCountdown(active: boolean, total = LISTEN_COUNTDOWN_SEC) {
  const [remaining, setRemaining] = useState(total)
  const sessionRef = useRef(0)

  useEffect(() => {
    if (!active) {
      setRemaining(total)
      return
    }

    const session = sessionRef.current + 1
    sessionRef.current = session
    setRemaining(total)

    const id = window.setInterval(() => {
      if (session !== sessionRef.current) return
      setRemaining((value) => Math.max(0, value - 1))
    }, 1000)

    return () => window.clearInterval(id)
  }, [active, total])

  return remaining
}

function VoiceWaveform({ listening, className }: { listening: boolean; className?: string }) {
  return (
    <div
      className={clsx(
        'flex items-center justify-center gap-[3px] sm:gap-1',
        className,
      )}
      aria-hidden
    >
      {Array.from({ length: VOICE_BAR_COUNT }, (_, i) => (
        <span
          key={i}
          className={clsx(
            'h-8 w-[3px] origin-center rounded-full bg-gold sm:h-9',
            listening
              ? 'animate-[hero-voice-bar_0.75s_ease-in-out_infinite]'
              : 'animate-[hero-voice-bar_1.25s_ease-in-out_infinite]',
          )}
          style={{ animationDelay: `${(i % 7) * 0.08}s` }}
        />
      ))}
    </div>
  )
}

function HeroVoiceSearchPanel({
  conversation,
  onClose,
  onRetry,
}: {
  conversation: HeroVoiceConversation
  onClose: () => void
  onRetry: () => void
}) {
  const { t } = useTranslation()
  const { phase, listening, heard, errorKey } = conversation
  const isListening = listening || phase === 'listening'
  const countdown = useListenCountdown(isListening)

  return (
    <div
      id="hero-voice-search-panel"
      role="region"
      aria-labelledby="hero-voice-search-title"
      aria-live="polite"
      className="px-4 py-4 sm:px-5 sm:py-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id="hero-voice-search-title" className="font-display text-lg text-carbon sm:text-xl">
            {t('hero.voice.title')}
          </p>
        </div>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClose}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-muted transition hover:text-carbon"
          aria-label={t('hero.julia.close')}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="my-5 flex min-h-9 w-full items-center justify-center">
        {isListening ? (
          <>
            <span
              className="font-display text-4xl tabular-nums text-gold sm:text-5xl"
              aria-hidden
            >
              {countdown}
            </span>
            <span className="sr-only">{t('hero.voice.listeningCountdown', { seconds: countdown })}</span>
          </>
        ) : (
          <VoiceWaveform listening={false} className="w-full" />
        )}
      </div>

      {phase === 'speaking' ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted">
          <SpeakingPulse />
          {t('hero.voice.speaking')}
        </p>
      ) : null}

      {phase === 'listening' ? (
        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-2 text-sm text-muted">
            <ListeningPulse />
            {t('hero.voice.listening')}
          </p>
          <p className="text-sm font-semibold text-carbon">{t('hero.voice.listeningHint')}</p>
        </div>
      ) : null}

      {phase === 'unrecognized' ? (
        <div className="space-y-2 text-center">
          <p className="text-sm text-muted">{t('hero.voice.unrecognized', { phrase: heard })}</p>
          <p className="text-xs text-muted">{t('hero.voice.retrying')}</p>
        </div>
      ) : null}

      {phase === 'success' ? (
        <p className="text-center text-sm text-carbon">{t('hero.voice.success', { phrase: heard })}</p>
      ) : null}

      {phase === 'error' ? (
        <div className="space-y-3 text-center">
          <p className="text-sm text-muted">{t(`hero.voice.errors.${errorKey || 'generic'}`)}</p>
          {errorKey !== 'unsupported' ? (
            <button
              type="button"
              onClick={onRetry}
              className="w-full border border-edge px-4 py-2.5 text-sm font-semibold text-carbon transition hover:bg-sand"
            >
              {t('hero.voice.retry')}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function ListeningPulse() {
  return (
    <span className="relative flex h-2.5 w-2.5" aria-hidden>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
    </span>
  )
}

function SpeakingPulse() {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-gold animate-[hero-dot_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}
