import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { properties } from '../../data/properties'
import { useAudioWaveform } from '../../hooks/useAudioWaveform'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { useRotatingText } from '../../hooks/useRotatingText'
import { formatPriceArs } from '../../lib/format'
import { PropertyTiltImage } from '../property/PropertyTiltImage'
import type { Property } from '../../types/property'
import { HeroVoiceDemoButton, type HeroVoiceConversation } from './HeroVoiceDemoButton'
import { JuliaMicButton } from './JuliaMicButton'
import { JULIA_VOICE_MODE } from '../../config/juliaVoice'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'

const DEBOUNCE_MS = 450
const MIN_QUERY_LENGTH = 2
const MAX_RESULTS = 4
/** Velocidad lineal del haz sobre el perímetro (px/s). Más bajo = más lento/suave. */
const BEAM_SPEED_PX_PER_SEC = 320
const BEAM_DURATION_MIN_S = 3.2
const BEAM_DURATION_MAX_S = 12

function beamDurationFromSize(width: number, height: number) {
  const perimeter = 2 * (Math.max(width, 1) + Math.max(height, 1))
  return Math.min(
    BEAM_DURATION_MAX_S,
    Math.max(BEAM_DURATION_MIN_S, perimeter / BEAM_SPEED_PX_PER_SEC),
  )
}

const TYPE_SEARCH_ALIASES: Record<Property['type'], string> = {
  departamento: 'departamento depto apartment apartamento',
  casa: 'casa house hogar',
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
    mode: JULIA_VOICE_MODE,
  })
  const debounceRef = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const voiceCancelRef = useRef<(() => void) | null>(null)
  const voiceRetryRef = useRef<(() => void) | null>(null)
  const isRealtimeMode = JULIA_VOICE_MODE === 'realtime'
  const julia = useJuliaVoice()
  const [beamDurationSec, setBeamDurationSec] = useState(BEAM_DURATION_MIN_S)
  const [unavailableTick, setUnavailableTick] = useState(0)
  const showUnavailable = unavailableTick > 0

  const closeVoiceConversation = useCallback(() => {
    voiceCancelRef.current?.()
    setVoiceOpen(false)
    setVoiceConversation({
      active: false,
      phase: 'idle',
      listening: false,
      heard: '',
      errorKey: '',
      mode: JULIA_VOICE_MODE,
    })
  }, [])

  const voiceActive = isRealtimeMode ? julia.conversation.active : voiceOpen
  const voiceConversationResolved = isRealtimeMode ? julia.conversation : voiceConversation
  const retryVoice = isRealtimeMode ? julia.retry : () => voiceRetryRef.current?.()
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
    if (!voiceActive || isRealtimeMode) return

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
  }, [closeVoiceConversation, isRealtimeMode, voiceActive])

  const handleVoiceConversationChange = useCallback((state: HeroVoiceConversation) => {
    setVoiceConversation(state)
    if (state.active) {
      setFocused(false)
      inputRef.current?.blur()
    }
  }, [])

  const panelOpen = !voiceActive && (hasTypedEnough || thinking || hasSearched)
  const showResultsBody = !voiceActive && hasTypedEnough && (thinking || hasSearched)

  const beamHot = focused || voiceActive || panelOpen

  useEffect(() => {
    if (unavailableTick === 0) return
    const id = window.setTimeout(() => setUnavailableTick(0), 7000)
    return () => window.clearTimeout(id)
  }, [unavailableTick])

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return

    const syncBeamDuration = () => {
      const { width, height } = shell.getBoundingClientRect()
      setBeamDurationSec(beamDurationFromSize(width, height))
    }

    syncBeamDuration()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncBeamDuration)
      return () => window.removeEventListener('resize', syncBeamDuration)
    }

    const observer = new ResizeObserver(syncBeamDuration)
    observer.observe(shell)
    return () => observer.disconnect()
  }, [voiceActive])

  return (
    <div ref={rootRef} className="relative z-50 mx-auto w-full max-w-2xl">
      <div
        ref={shellRef}
        className={clsx(
          'julia-ai-shell',
          beamHot && 'julia-ai-shell--hot',
          panelOpen && 'julia-ai-shell--panel-open',
          voiceActive && 'julia-ai-shell--voice-active',
        )}
        style={{ '--julia-beam-duration': `${beamDurationSec}s` } as CSSProperties}
      >
        <div className="julia-ai-shell__face">
          <span className="julia-ai-shell__border" aria-hidden />
          <span className="julia-ai-shell__beam" aria-hidden />
          <div className="julia-ai-shell__header">
            <JuliaNameTag name={t('hero.julia.name')} badge={t('hero.julia.badge')} />
          </div>

          <div className="julia-ai-shell__row">
            <div className="julia-ai-shell__input">
              {voiceActive ? (
                <HeroVoiceSearchPanel
                  conversation={voiceConversationResolved}
                  onRetry={retryVoice}
                />
              ) : showUnavailable ? (
                <p
                  role="status"
                  className="julia-ai-shell__field text-left text-sm leading-snug text-ivory/90"
                >
                  {t('hero.voice.unavailable')}
                </p>
              ) : (
                <label className="julia-ai-shell__field">
                  <span className="sr-only">{t('hero.searchAria')}</span>
                  <PersonIcon />
                  <div className="relative min-w-0 flex-1">
                    {showPlaceholder ? (
                      <span
                        key={rotatingPlaceholder}
                        aria-hidden
                        className="pointer-events-none absolute inset-0 truncate text-ivory/55 animate-[hero-placeholder_0.45s_ease-out]"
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
                      onBlur={() => setFocused(false)}
                      className="w-full bg-transparent text-ivory outline-none placeholder:text-transparent"
                      autoComplete="off"
                    />
                  </div>
                  {query ? (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={dismiss}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-ivory/55 transition hover:text-ivory"
                      aria-label={t('hero.julia.clear')}
                    >
                      <CloseIcon />
                    </button>
                  ) : null}
                </label>
              )}
            </div>

            {isRealtimeMode ? (
              <JuliaMicButton onUnavailable={() => setUnavailableTick((n) => n + 1)} />
            ) : (
              <HeroVoiceDemoButton
                open={voiceOpen}
                onOpenChange={setVoiceOpen}
                onConversationChange={handleVoiceConversationChange}
                cancelRef={voiceCancelRef}
                retryRef={voiceRetryRef}
              />
            )}
          </div>
        </div>
      </div>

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
  )
}

function JuliaNameTag({ name, badge }: { name: string; badge: string }) {
  return (
    <span className="hero-ai-name-tag__label--inline">
      {name}
      <span className="hero-ai-name-tag__divider" aria-hidden />
      <span className="hero-ai-name-tag__badge">{badge}</span>
    </span>
  )
}

function PersonIcon() {
  return (
    <svg aria-hidden className="h-5 w-5 shrink-0 text-ivory/55" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

const SPECTRUM_BARS = 48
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

/** Colores del espectro por banda (graves → agudos). */
const SPECTRUM_BAND_COLORS = ['#d4a017', '#e8c45a', '#f5e6b8', '#c4b4ff', '#9b8cff', '#5ec4d4'] as const

function spectrumColorAt(t: number): string {
  const clamped = Math.min(1, Math.max(0, t))
  const scaled = clamped * (SPECTRUM_BAND_COLORS.length - 1)
  const i = Math.floor(scaled)
  return SPECTRUM_BAND_COLORS[Math.min(i, SPECTRUM_BAND_COLORS.length - 1)]!
}

function drawSpectrumBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (h <= 0 || w <= 0) return
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.arcTo(x + w, y, x + w, y + radius, radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius)
  ctx.lineTo(x + radius, y + h)
  ctx.arcTo(x, y + h, x, y + h - radius, radius)
  ctx.lineTo(x, y + radius)
  ctx.arcTo(x, y, x + radius, y, radius)
  ctx.closePath()
  ctx.fill()
}

/** Espectro de frecuencias (barras desde la línea base + reflejo). */
function VoiceWaveform({ levels, className }: { levels: number[]; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const applySize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { width: rect.width, height: rect.height, dpr }
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
    }

    applySize()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', applySize)
      return () => window.removeEventListener('resize', applySize)
    }

    const observer = new ResizeObserver(applySize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height, dpr } = sizeRef.current
    if (width === 0 || height === 0) return

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const barCount = levels.length
    if (barCount === 0) return

    const slot = width / barCount
    const gap = Math.max(1.5, slot * 0.42)
    const barWidth = Math.max(1.5, slot - gap)
    const radius = Math.min(1.5, barWidth / 2)
    const baseline = height * 0.58
    const maxBarHeight = height * 0.52
    const mirrorMax = height * 0.28

    // Línea base del espectro
    ctx.save()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, baseline + 0.5)
    ctx.lineTo(width, baseline + 0.5)
    ctx.stroke()
    ctx.restore()

    levels.forEach((level, i) => {
      const energy = Math.min(1, Math.max(0, level))
      const barHeight = Math.max(2, energy * maxBarHeight)
      const x = i * slot + gap / 2
      const t = barCount <= 1 ? 0 : i / (barCount - 1)
      const band = spectrumColorAt(t)

      // Barra principal (crece hacia arriba)
      const grad = ctx.createLinearGradient(0, baseline - barHeight, 0, baseline)
      grad.addColorStop(0, '#fff8e7')
      grad.addColorStop(0.35, band)
      grad.addColorStop(1, `${band}55`)
      ctx.fillStyle = grad
      ctx.shadowColor = energy > 0.35 ? `${band}99` : 'transparent'
      ctx.shadowBlur = energy > 0.35 ? 6 + energy * 6 : 0
      drawSpectrumBar(ctx, x, baseline - barHeight, barWidth, barHeight, radius)

      // Reflejo espejo (espectro clásico)
      const mirrorH = Math.max(1.5, energy * mirrorMax * 0.55)
      const mirrorGrad = ctx.createLinearGradient(0, baseline + 2, 0, baseline + 2 + mirrorH)
      mirrorGrad.addColorStop(0, `${band}66`)
      mirrorGrad.addColorStop(1, `${band}00`)
      ctx.shadowBlur = 0
      ctx.fillStyle = mirrorGrad
      drawSpectrumBar(ctx, x, baseline + 2, barWidth, mirrorH, radius)
    })
  }, [levels])

  return <canvas ref={canvasRef} className={clsx('h-16 w-full sm:h-[4.5rem]', className)} aria-hidden />
}

function HeroVoiceSearchPanel({
  conversation,
  onRetry,
}: {
  conversation: HeroVoiceConversation
  onRetry: () => void
}) {
  const { t } = useTranslation()
  const { phase, listening, heard, errorKey, mode = 'demo', assistantLine } = conversation
  const isRealtime = mode === 'realtime'
  const isListening = listening || phase === 'listening'
  const isSpeaking = phase === 'speaking'
  const countdown = useListenCountdown(isListening && !isRealtime)
  const julia = useJuliaVoice()
  const analyserGetter = !isRealtime ? null : isSpeaking ? julia.getOutputAnalyser : julia.getInputAnalyser
  const waveformLevels = useAudioWaveform(analyserGetter, isListening || isSpeaking, SPECTRUM_BARS)

  return (
    <div
      id="hero-voice-search-panel"
      role="region"
      aria-labelledby="hero-voice-search-title"
      aria-live="polite"
      className="px-4 py-4 sm:px-5 sm:py-5"
    >
      <div>
        <p id="hero-voice-search-title" className="font-display text-lg text-ivory sm:text-xl">
          {t('hero.voice.title')}
        </p>
      </div>

      <div className="my-5 flex min-h-9 w-full items-center justify-center">
        {isListening && !isRealtime ? (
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
          <VoiceWaveform levels={waveformLevels} className="w-full" />
        )}
      </div>

      {phase === 'speaking' ? (
        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-2 text-sm text-ivory/55">
            <SpeakingPulse />
            {isRealtime
              ? assistantLine
                ? t('hero.voice.speaking')
                : t('hero.voice.realtime.connecting')
              : t('hero.voice.speaking')}
          </p>
          {isRealtime && assistantLine ? (
            <p className="text-sm text-ivory">{assistantLine}</p>
          ) : null}
        </div>
      ) : null}

      {phase === 'listening' ? (
        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-2 text-sm text-ivory/55">
            <ListeningPulse />
            {t('hero.voice.listening')}
          </p>
          <p className="text-sm font-semibold text-ivory">
            {isRealtime ? t('hero.voice.realtime.listeningHint') : t('hero.voice.listeningHint')}
          </p>
          {heard ? <p className="text-xs text-ivory/55">«{heard}»</p> : null}
        </div>
      ) : null}

      {phase === 'unrecognized' ? (
        <div className="space-y-2 text-center">
          <p className="text-sm text-ivory/55">{t('hero.voice.unrecognized', { phrase: heard })}</p>
          <p className="text-xs text-ivory/55">{t('hero.voice.retrying')}</p>
        </div>
      ) : null}

      {phase === 'success' ? (
        <p className="text-center text-sm text-ivory">
          {isRealtime
            ? t('hero.voice.realtime.success', { phrase: heard || '…' })
            : t('hero.voice.success', { phrase: heard })}
        </p>
      ) : null}

      {phase === 'error' ? (
        <div className="space-y-3 text-center">
          <p className="text-sm text-ivory/55">{t(`hero.voice.errors.${errorKey || 'generic'}`)}</p>
          {errorKey !== 'unsupported' ? (
            <button
              type="button"
              onClick={onRetry}
              className="w-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-white/5"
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
