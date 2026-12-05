import clsx from 'clsx'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { JULIA_VOICE_MODE } from '../../config/juliaVoice'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { monthlyTotal } from '../../data/properties'
import { zoneRegion, zones } from '../../data/zones'
import { useLocalizedProperty } from '../../hooks/useLocalizedProperty'
import { formatPriceArs } from '../../lib/format'
import { parseJuliaQuery, runJuliaQuery, textMatches } from '../../lib/juliaQuery'
import { propertySearchHref } from '../../lib/searchParams'
import { catalogNumber } from '../../lib/zoneTiles'
import { PROPERTY_TYPES, type Property, type PropertyType } from '../../types/property'
import { propertyTypeLabelKey } from '../../lib/propertyType'
import { ArrowRightIcon, ChevronDownIcon, CloseIcon } from '../ui/icons'
import { HeroVoiceDemoButton, type HeroVoiceConversation } from '../sections/HeroVoiceDemoButton'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { JuliaMicButton } from '../sections/JuliaMicButton'
import { JuliaVoicePanel } from './JuliaVoicePanel'

const BUDGETS = [800_000, 1_200_000, 1_800_000, 2_500_000] as const
const DEBOUNCE_MS = 350
const MAX_RESULTS = 4

const IDLE_VOICE: HeroVoiceConversation = {
  active: false,
  phase: 'idle',
  listening: false,
  heard: '',
  errorKey: '',
  mode: JULIA_VOICE_MODE,
}

function Field({
  label,
  value,
  onChange,
  children,
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <div className={clsx('relative bg-grafito-2 px-4 pb-2.5 pt-3 focus-within:bg-[#33413f]', className)}>
      <label htmlFor={id} className="plate block text-[0.7rem] text-on-dark-2">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent pr-6 text-[1rem] font-semibold text-on-dark outline-none [&>option]:bg-grafito [&>option]:text-on-dark"
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-on-dark-2" />
    </div>
  )
}

function ResultRow({ property }: { property: Property }) {
  const { i18n } = useTranslation()
  const localized = useLocalizedProperty(property)
  return (
    <Link
      to={`/propiedades/${property.slug}`}
      className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-sunk"
    >
      <img src={property.images[0]} alt="" className="aspect-square w-full object-cover" loading="lazy" />
      <span className="min-w-0">
        <span className="plate block text-[0.7rem] text-ink-3">
          N.º {catalogNumber(property.ref)} · {property.zone}
        </span>
        <span className="block truncate font-semibold text-ink">{localized.title}</span>
        <span className="nums block text-xs text-ink-3">
          {property.rooms} amb · {property.sqm} m²
        </span>
      </span>
      <span className="nums text-sm font-bold text-ink">{formatPriceArs(monthlyTotal(property), i18n.language)}</span>
    </Link>
  )
}

/** Placa de búsqueda: filtros directos + línea de Julia en lenguaje natural y voz. */
export function HeroSearch() {
  const { t, i18n } = useTranslation()
  const wide = useMediaQuery('(min-width: 640px)')
  const navigate = useNavigate()
  const julia = useJuliaVoice()
  const isRealtime = JULIA_VOICE_MODE === 'realtime'

  const [zona, setZona] = useState('')
  const [tipo, setTipo] = useState<PropertyType | ''>('')
  const [max, setMax] = useState('')

  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [voiceState, setVoiceState] = useState<HeroVoiceConversation>(IDLE_VOICE)
  const voiceCancelRef = useRef<(() => void) | null>(null)
  const voiceRetryRef = useRef<(() => void) | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const voiceActive = isRealtime ? julia.conversation.active : voiceOpen
  const conversation = isRealtime ? julia.conversation : voiceState
  const retryVoice = isRealtime ? julia.retry : () => voiceRetryRef.current?.()

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [query])

  useEffect(() => {
    if (!unavailable) return
    const id = window.setTimeout(() => setUnavailable(false), 7000)
    return () => window.clearTimeout(id)
  }, [unavailable])

  const answer = useMemo(() => {
    if (debounced.length < 2) return null
    const parsed = parseJuliaQuery(debounced)
    const hasFilters = parsed.understood.length > 0
    const list = hasFilters ? runJuliaQuery(parsed) : textMatches(debounced)
    return { parsed, list, hasFilters }
  }, [debounced])

  const clear = useCallback(() => {
    setQuery('')
    setDebounced('')
  }, [])

  useEffect(() => {
    if (!answer) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) clear()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clear()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [answer, clear])

  const submitFilters = (e: FormEvent) => {
    e.preventDefault()
    navigate(propertySearchHref({ zona, tipo, precioMax: max ? Number(max) : undefined }))
  }

  const submitJulia = (e: FormEvent) => {
    e.preventDefault()
    if (!answer) return
    navigate(propertySearchHref(answer.hasFilters ? answer.parsed.filters : {}))
  }

  const typing = query.trim().length >= 2 && debounced !== query.trim()

  return (
    <div ref={rootRef} id="tour-assistant" className="relative flex h-full flex-col bg-grafito text-on-dark">
      <form onSubmit={submitFilters} className="grid gap-[3px] bg-grafito sm:grid-cols-[1fr_1fr_1fr_auto]" aria-label={t('home.search.formAria')}>
        <Field label={t('home.search.zone')} value={zona} onChange={setZona}>
          <option value="">{t('home.search.anyZone')}</option>
          {(['CABA', 'GBA Norte'] as const).map((region) => (
            <optgroup key={region} label={region}>
              {zones.filter((z) => zoneRegion[z] === region).map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </optgroup>
          ))}
        </Field>
        <Field label={t('home.search.type')} value={tipo} onChange={(v) => setTipo(v as PropertyType | '')}>
          <option value="">{t('home.search.anyType')}</option>
          {PROPERTY_TYPES.map((ty) => (
            <option key={ty} value={ty}>{t(propertyTypeLabelKey(ty, 'full'))}</option>
          ))}
        </Field>
        <Field label={t('home.search.budget')} value={max} onChange={setMax}>
          <option value="">{t('home.search.anyBudget')}</option>
          {BUDGETS.map((b) => (
            <option key={b} value={b}>{t('home.search.upTo', { amount: formatPriceArs(b, i18n.language) })}</option>
          ))}
        </Field>
        <button
          type="submit"
          className="inline-flex min-h-14 items-center justify-center gap-2 bg-marca px-6 font-semibold text-on-marca transition-colors hover:bg-marca-deep"
        >
          {t('home.search.submit')}
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      <div className="flex flex-1 flex-col justify-center border-t-[3px] border-joint/30 px-4 py-3">
        <div className="flex items-center gap-3">
        {voiceActive ? (
          <div className="min-w-0 flex-1">
            <JuliaVoicePanel conversation={conversation} onRetry={retryVoice} />
          </div>
        ) : (
          <form onSubmit={submitJulia} className="flex min-w-0 flex-1 items-center gap-3">
            <span className="plate shrink-0 bg-marca px-2 py-1 text-[0.7rem] text-on-marca">Julia</span>
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t('home.search.juliaAria')}</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(wide ? 'home.search.juliaPlaceholder' : 'home.search.juliaPlaceholderShort')}
                enterKeyHint="search"
                autoComplete="off"
                className="w-full bg-transparent py-2 text-[0.98rem] text-on-dark outline-none placeholder:text-on-dark-2"
              />
            </label>
            {query ? (
              <button
                type="button"
                onClick={clear}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-on-dark-2 hover:text-on-dark"
                aria-label={t('home.search.clear')}
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            ) : null}
          </form>
        )}
            {isRealtime ? (
              <JuliaMicButton onUnavailable={() => setUnavailable(true)} />
            ) : (
              <HeroVoiceDemoButton
                open={voiceOpen}
                onOpenChange={setVoiceOpen}
                onConversationChange={(s) => {
                  setVoiceState(s)
                  if (s.active) inputRef.current?.blur()
                }}
                cancelRef={voiceCancelRef}
                retryRef={voiceRetryRef}
              />
            )}
        </div>
        {unavailable && !voiceActive ? (
          <p role="status" className="mt-1 text-sm text-on-dark-2">
            {t('hero.voice.unavailable')}
          </p>
        ) : null}
      </div>

      {answer || typing ? (
        <div
          className="absolute inset-x-0 top-full z-40 border-[3px] border-t-0 border-joint bg-tile text-ink shadow-[var(--shadow-lift)]"
          role="region"
          aria-live="polite"
          aria-label={t('home.search.resultsAria')}
        >
          <div className="flex flex-wrap items-center gap-2 border-b-[3px] border-ground px-4 py-3 text-sm">
            {typing || !answer ? (
              <span className="flex items-center gap-2 text-ink-3">
                <span className="inline-flex gap-1" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 bg-marca animate-[pulse-dot_1.1s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
                {t('home.search.thinking')}
              </span>
            ) : (
              <>
                <span className="text-ink-2">
                  {answer.list.length
                    ? t('home.search.found', { count: answer.list.length })
                    : t('home.search.none')}
                </span>
                {answer.parsed.understood.map((u) => (
                  <span key={u} className="plate bg-sunk px-2 py-0.5 text-[0.7rem] text-ink-2">
                    {u}
                  </span>
                ))}
              </>
            )}
          </div>
          {answer && !typing && answer.list.length > 0 ? (
            <>
              <div className="divide-y-[3px] divide-ground">
                {answer.list.slice(0, MAX_RESULTS).map((p) => (
                  <ResultRow key={p.id} property={p} />
                ))}
              </div>
              {answer.hasFilters ? (
                <Link
                  to={propertySearchHref(answer.parsed.filters)}
                  className="flex items-center justify-between border-t-[3px] border-ground px-4 py-3 text-sm font-semibold text-marca-ink hover:bg-sunk"
                >
                  {t('home.search.seeAll')}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
