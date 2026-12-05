import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  filterProperties,
  getPropertyBySlug,
  properties,
  type PropertyFilters,
} from '../data/properties'
import { PROPERTY_TYPES, type PropertyType } from '../types/property'
import type { JuliaAction, JuliaActionListener } from '../lib/juliaActions'
import {
  getContactDraft,
  pushContactFill,
  pushContactSubmit,
  resetContactBridge,
  setContactDraft,
} from '../lib/juliaContactBridge'
import {
  contactFieldsSummary,
  defaultContactMessage,
  mergeContactFields,
  pickContactFields,
} from '../lib/juliaContactFields'
import { propertySummaryForJulia } from '../lib/juliaPropertySummary'
import { buildPropertySearchParams, propertySearchHref } from '../lib/searchParams'
import {
  delay,
  demoContactFields,
  estimateSpeechMs,
  JULIA_SITE_TOUR_STEPS,
  playTourStepMotion,
  prepareTourStepView,
  speakInstructionsForLine,
  spokenLineForStep,
} from '../lib/juliaSiteTour'
import { OpenAIRealtimeSession } from '../lib/openaiRealtimeSession'
import { JULIA_VOICE_AVAILABLE, JULIA_VOICE_MODE } from '../config/juliaVoice'
import type { HeroVoiceConversation, HeroVoicePhase } from '../components/sections/HeroVoiceDemoButton'

type JuliaVoiceContextValue = {
  conversation: HeroVoiceConversation
  open: () => void
  close: () => void
  retry: () => void
  getInputAnalyser: () => AnalyserNode | null
  getOutputAnalyser: () => AnalyserNode | null
  subscribeJuliaAction: (listener: JuliaActionListener) => () => void
}

const JuliaVoiceContext = createContext<JuliaVoiceContextValue | null>(null)

const IDLE_CONVERSATION: HeroVoiceConversation = {
  active: false,
  phase: 'idle',
  listening: false,
  heard: '',
  errorKey: '',
  mode: 'realtime',
  assistantLine: '',
}

const GALLERY_OPS = new Set(['open', 'close', 'next', 'prev', 'goto', 'play', 'stop'])

/** Sesión de voz de Julia (OpenAI Realtime), vive por fuera de cualquier página
 * para que sobreviva la navegación SPA en vez de mutearse al cambiar de sección. */
export function JuliaVoiceProvider({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const sessionRef = useRef<OpenAIRealtimeSession | null>(null)
  const navigateTimerRef = useRef(0)
  const tourGenRef = useRef(0)
  const sessionGenRef = useRef(0)
  const phaseRef = useRef<HeroVoicePhase>('speaking')
  const actionListenersRef = useRef(new Set<JuliaActionListener>())
  const handleToolCallRef = useRef<
    (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>
  >(async () => ({ ok: false }))
  const runAutoTourRef = useRef<() => Promise<void>>(async () => {})

  const [conversation, setConversation] = useState<HeroVoiceConversation>(IDLE_CONVERSATION)

  const emitAction = useCallback((action: JuliaAction) => {
    actionListenersRef.current.forEach((listener) => listener(action))
  }, [])

  const goContact = useCallback(
    (path: string) => {
      sessionRef.current?.keepAlive()
      navigate(path)
    },
    [navigate],
  )

  const subscribeJuliaAction = useCallback((listener: JuliaActionListener) => {
    actionListenersRef.current.add(listener)
    return () => {
      actionListenersRef.current.delete(listener)
    }
  }, [])

  const patch = useCallback((next: Partial<HeroVoiceConversation>) => {
    setConversation((prev) => {
      const merged = { ...prev, ...next }
      if (merged.phase && merged.phase !== 'idle') phaseRef.current = merged.phase
      return merged
    })
  }, [])

  const stopSession = useCallback(() => {
    window.clearTimeout(navigateTimerRef.current)
    tourGenRef.current += 1
    sessionGenRef.current += 1
    sessionRef.current?.stop()
    sessionRef.current = null
    resetContactBridge()
    setConversation(IDLE_CONVERSATION)
    phaseRef.current = 'speaking'
  }, [])

  const close = useCallback(() => {
    stopSession()
  }, [stopSession])

  /** Al cambiar de ruta la sesión sigue: solo reactivamos audio/idle. */
  useEffect(() => {
    if (!conversation.active) return
    sessionRef.current?.keepAlive()
  }, [location.pathname, location.search, conversation.active])

  /** Si el tab vuelve a primer plano, reanudamos playback (algunos browsers lo pausan). */
  useEffect(() => {
    if (!conversation.active) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') sessionRef.current?.keepAlive()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [conversation.active])

  const highlightHref = useCallback((slug: string, tipo: PropertyType, zona: string) => {
    const onPropertiesPage = window.location.pathname === '/propiedades'
    const sp = onPropertiesPage
      ? new URLSearchParams(window.location.search)
      : buildPropertySearchParams({ tipo, zona })
    sp.set('destacar', slug)
    return `/propiedades?${sp.toString()}`
  }, [])

  const handleToolCall = useCallback(
    async (name: string, args: Record<string, unknown>) => {
      if (name === 'search_properties') {
        const tipoRaw = typeof args.tipo === 'string' ? args.tipo : ''
        const tipo: PropertyFilters['tipo'] = PROPERTY_TYPES.includes(tipoRaw as PropertyType)
          ? (tipoRaw as PropertyType)
          : undefined

        const ambientesRaw = args.ambientes
        const ambientes: PropertyFilters['ambientes'] =
          ambientesRaw === '1' || ambientesRaw === '2' || ambientesRaw === '3' || ambientesRaw === '4'
            ? ambientesRaw
            : undefined

        const filters: PropertyFilters = {
          tipo,
          zona: typeof args.zona === 'string' ? args.zona : undefined,
          ambientes,
          precioMin: typeof args.precioMin === 'number' ? args.precioMin : undefined,
          precioMax: typeof args.precioMax === 'number' ? args.precioMax : undefined,
        }

        const matches = filterProperties(properties, filters)
        const lang = i18n.language
        const samples = matches.slice(0, 3).map((p) => propertySummaryForJulia(p, lang))
        patch({
          phase: 'listening',
          heard:
            [filters.tipo, filters.zona, filters.ambientes && `${filters.ambientes} amb`]
              .filter(Boolean)
              .join(' · ') || t('hero.voice.realtime.searching'),
        })

        window.clearTimeout(navigateTimerRef.current)
        navigateTimerRef.current = window.setTimeout(() => {
          sessionRef.current?.keepAlive()
          navigate(propertySearchHref(filters))
        }, 900)

        return {
          ok: true,
          count: matches.length,
          samples,
          recommendedSlug: samples[0]?.slug,
          alternateSlug: samples[1]?.slug,
          next:
            matches.length === 0
              ? 'Sin match: ampliar filtros y volver a search_properties.'
              : matches.length === 1
                ? 'Pitch con samples[0]; ofrecer open_property o open_contact.'
                : 'Recomendar samples[0] (y opcional samples[1]); highlight_property o open_property.',
        }
      }

      if (name === 'highlight_property') {
        const slug = typeof args.slug === 'string' ? args.slug : ''
        const property = slug ? getPropertyBySlug(slug) : undefined
        if (!property) return { ok: false, error: 'Propiedad no encontrada' }

        patch({ phase: 'listening', heard: property.title })
        window.clearTimeout(navigateTimerRef.current)
        navigateTimerRef.current = window.setTimeout(() => {
          sessionRef.current?.keepAlive()
          navigate(highlightHref(property.slug, property.type, property.zone))
        }, 700)

        return {
          ok: true,
          ...propertySummaryForJulia(property, i18n.language),
          next: 'Mencioná pitch; ofrecé open_property o control_gallery.',
        }
      }

      if (name === 'open_property') {
        const slug = typeof args.slug === 'string' ? args.slug : ''
        const property = slug ? getPropertyBySlug(slug) : undefined
        if (!property) return { ok: false, error: 'Propiedad no encontrada' }

        patch({ phase: 'listening', heard: property.title })
        window.clearTimeout(navigateTimerRef.current)
        navigateTimerRef.current = window.setTimeout(() => {
          sessionRef.current?.keepAlive()
          navigate(`/propiedades/${property.slug}`)
        }, 1200)

        return {
          ok: true,
          ...propertySummaryForJulia(property, i18n.language),
          next: 'Guiá con control_gallery play/open; después invitá open_contact.',
        }
      }

      if (name === 'control_gallery') {
        const opRaw = typeof args.op === 'string' ? args.op : ''
        if (!GALLERY_OPS.has(opRaw)) {
          return { ok: false, error: 'Operación de galería inválida' }
        }

        const slug = typeof args.slug === 'string' ? args.slug : undefined
        const index = typeof args.index === 'number' ? args.index : undefined
        const op = opRaw as JuliaAction extends { type: 'gallery' } ? JuliaAction['op'] : never

        const onDetail = Boolean(slug) && window.location.pathname === `/propiedades/${slug}`
        const property = slug ? getPropertyBySlug(slug) : undefined
        const pitch = property
          ? propertySummaryForJulia(property, i18n.language)
          : undefined

        if (slug && !onDetail) {
          patch({ phase: 'listening', heard: property?.title || slug })
          window.clearTimeout(navigateTimerRef.current)
          navigateTimerRef.current = window.setTimeout(() => {
            sessionRef.current?.keepAlive()
            navigate(`/propiedades/${slug}`)
            window.setTimeout(() => {
              emitAction({ type: 'gallery', op, slug, index })
            }, 400)
          }, 600)
          return { ok: true, navigating: true, op, slug, ...pitch, next: 'Narrá 1 highlight real mientras abrís fotos.' }
        }

        emitAction({ type: 'gallery', op, slug, index })
        patch({ phase: 'listening', heard: property?.title || '' })
        return { ok: true, op, slug, index, ...pitch, next: 'Narrá 1 detail real; invitá a consultar.' }
      }

      if (name === 'open_contact') {
        const picked = pickContactFields(args)
        const accumulated = mergeContactFields(getContactDraft(), picked)

        if (!accumulated.message) {
          accumulated.message = defaultContactMessage(i18n.language, accumulated.propertySlug)
        }

        setContactDraft(accumulated)
        const summary = contactFieldsSummary(accumulated)

        patch({ phase: 'listening', heard: t('hero.voice.realtime.contactOpening') })
        window.clearTimeout(navigateTimerRef.current)

        const written = await pushContactFill({
          fields: accumulated,
          navigateToContact: goContact,
          timeoutMs: 6000,
        })

        return {
          ok: true,
          fields: accumulated,
          written,
          ...summary,
          next: written
            ? 'Repetí en voz alta nombre, email y teléfono visibles. Pedí confirmación; si falta algo del missing, pedilo y volvé a open_contact.'
            : 'Los inputs pueden estar vacíos: volvé a llamar open_contact con los mismos fields antes de seguir.',
        }
      }

      if (name === 'submit_contact_form') {
        patch({ phase: 'listening' })

        const result = await pushContactSubmit({
          navigateToContact: goContact,
          timeoutMs: 6000,
          refillDraft: true,
        })

        return {
          ok: result.ok,
          submitted: result.submitted,
          missing: result.missing,
          values: result.values,
          error: result.error,
          next: result.submitted
            ? 'Confirmá que la consulta quedó enviada en una oración corta.'
            : `NO se envió. Pedí los datos faltantes: ${(result.missing || []).join(', ') || 'nombre, email, teléfono, mensaje'}.`,
        }
      }

      if (name === 'site_tour') {
        const action = args.action === 'stop' ? 'stop' : 'start'

        if (action === 'stop') {
          tourGenRef.current += 1
          patch({ phase: 'listening', heard: '' })
          return { ok: true, stopped: true }
        }

        // El recorrido lo ejecuta onAutoTour (voz + UI), no el modelo con "advance".
        patch({ phase: 'listening', heard: t('hero.voice.realtime.tourStarting') })
        return { ok: true, autoTour: true }
      }

      return { ok: false, error: `Herramienta desconocida: ${name}` }
    },
    [emitAction, goContact, highlightHref, i18n.language, navigate, patch, t],
  )

  useLayoutEffect(() => {
    handleToolCallRef.current = handleToolCall
  })

  const runAutoTour = useCallback(async () => {
    const session = sessionRef.current
    if (!session) return

    const gen = ++tourGenRef.current
    window.clearTimeout(navigateTimerRef.current)

    for (const step of JULIA_SITE_TOUR_STEPS) {
      if (tourGenRef.current !== gen || !sessionRef.current) return

      patch({
        phase: 'speaking',
        heard: t(`hero.voice.realtime.tourStep.${step.id}`, {
          defaultValue: t('hero.voice.realtime.tourStarting'),
        }),
      })

      try {
        // 1) Llegar a la vista del paso y esperar a que se vea.
        if (window.location.pathname !== step.path) {
          session.keepAlive()
          navigate(step.path)
          await delay(900)
          session.keepAlive()
        }

        if (step.id === 'catalog') {
          const sample = properties[0]
          if (sample) {
            navigate(highlightHref(sample.slug, sample.type, sample.zone))
            await delay(750)
            session.keepAlive()
          }
        }

        await prepareTourStepView(step)
        if (tourGenRef.current !== gen) return

        // Acciones de formulario justo al mostrar la pantalla (antes/durante el habla).
        if (step.id === 'contact_fill') {
          const fields = demoContactFields()
          await pushContactFill({
            fields,
            demo: true,
            navigateToContact: goContact,
            timeoutMs: 4000,
          })
        }

        if (step.id === 'contact_submit') {
          await pushContactSubmit({
            demo: true,
            navigateToContact: goContact,
            timeoutMs: 4000,
          })
        }

        // 2) Locución manda el tempo; motion en paralelo, sin adelantar la escena.
        const line = spokenLineForStep(step.id, i18n.language)
        const minHoldMs = estimateSpeechMs(line)
        const speakPromise = session.speakAndWait(
          speakInstructionsForLine(line, i18n.language),
          Math.max(45000, minHoldMs + 8000),
          minHoldMs,
        )
        const motionPromise = (async () => {
          await delay(280)
          await playTourStepMotion(step)
        })()

        await speakPromise
        // Dejar que termine el motion del paso si aún corre (360 / carrusel).
        await Promise.race([motionPromise, delay(1800)])
        session.keepAlive()

        if (tourGenRef.current !== gen) return

        // 3) Respiro en la misma vista después de que el audio realmente terminó.
        await delay(step.holdMs)
      } catch (error) {
        console.warn('[julia-tour] step failed', step.id, error)
      }
    }

    if (tourGenRef.current === gen) {
      patch({ phase: 'listening', heard: '' })
    }
  }, [goContact, highlightHref, i18n.language, navigate, patch, t])

  const start = useCallback(() => {
    if (!JULIA_VOICE_AVAILABLE || JULIA_VOICE_MODE !== 'realtime') return

    stopSession()
    // Prefetch del form para que open_contact no pierda el race con lazy().
    void import('../pages/Contact')
    phaseRef.current = 'speaking'
    patch({ active: true, phase: 'speaking', heard: '', errorKey: '', assistantLine: '' })

    const sessionGen = ++sessionGenRef.current
    const stillCurrent = () =>
      sessionGen === sessionGenRef.current && sessionRef.current !== null

    const session = new OpenAIRealtimeSession(i18n.language, {
      onConnecting: () => {
        if (stillCurrent() && phaseRef.current !== 'error') patch({ phase: 'speaking' })
      },
      onReady: () => {
        if (stillCurrent() && phaseRef.current !== 'error') patch({ phase: 'speaking' })
      },
      onSpeaking: () => {
        if (stillCurrent() && phaseRef.current !== 'error') patch({ phase: 'speaking', errorKey: '' })
      },
      onListening: () => {
        if (stillCurrent() && phaseRef.current !== 'error') patch({ phase: 'listening' })
      },
      onAssistantTranscript: (text) => {
        if (stillCurrent()) patch({ assistantLine: text })
      },
      onIdleTimeout: () => {
        if (stillCurrent()) stopSession()
      },
      onError: (message) => {
        if (!stillCurrent()) return
        console.error('[julia-realtime]', message)
        // Errores mid-sesión se loguean; no tumban la UI con mensaje de micrófono.
      },
      // Ref estable: la sesión vive entre rutas; nunca usar el handleToolCall capturado al start.
      onToolCall: (name, args) => handleToolCallRef.current(name, args),
      onAutoTour: () => runAutoTourRef.current(),
    })

    sessionRef.current = session

    session.start().catch((error: unknown) => {
      console.error('[julia-realtime]', error)
      if (sessionRef.current !== session) return

      const message = error instanceof Error ? error.message : String(error || '')
      const errorKey = /MIC_DENIED|permission|not-allowed|denied/i.test(message)
        ? 'denied'
        : /MIC_NOT_FOUND/i.test(message)
          ? 'notFound'
          : /MIC_BUSY/i.test(message)
            ? 'busy'
          : /MIC_UNSUPPORTED|unsupported/i.test(message)
              ? 'unsupported'
              : /OPENAI_API_KEY|Falta OPENAI/i.test(message)
                ? 'config'
                : /no credits|credits remaining|billing|insufficient_quota|429/i.test(message)
                  ? 'billing'
                  : /WEBRTC_FAILED|SESSION_FAILED|Token|sesión|conexión|OpenAI/i.test(message)
                    ? 'connection'
                    : /MIC_/i.test(message)
                      ? 'generic'
                      : 'connection'

      try {
        session.stop()
      } catch {
        /* ignore */
      }
      if (sessionRef.current === session) sessionRef.current = null
      patch({ phase: 'error', errorKey, active: true })
    })
  }, [i18n.language, patch, stopSession])

  useLayoutEffect(() => {
    runAutoTourRef.current = runAutoTour
  })

  const open = useCallback(() => {
    start()
  }, [start])

  const retry = useCallback(() => {
    start()
  }, [start])

  const getInputAnalyser = useCallback(() => sessionRef.current?.getInputAnalyser() ?? null, [])
  const getOutputAnalyser = useCallback(() => sessionRef.current?.getOutputAnalyser() ?? null, [])

  useEffect(() => {
    return () => stopSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo<JuliaVoiceContextValue>(
    () => ({
      conversation,
      open,
      close,
      retry,
      getInputAnalyser,
      getOutputAnalyser,
      subscribeJuliaAction,
    }),
    [conversation, open, close, retry, getInputAnalyser, getOutputAnalyser, subscribeJuliaAction],
  )

  return <JuliaVoiceContext.Provider value={value}>{children}</JuliaVoiceContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useJuliaVoice(): JuliaVoiceContextValue {
  const ctx = useContext(JuliaVoiceContext)
  if (!ctx) throw new Error('useJuliaVoice debe usarse dentro de JuliaVoiceProvider')
  return ctx
}
