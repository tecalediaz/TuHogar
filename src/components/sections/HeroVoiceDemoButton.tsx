import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState, type MutableRefObject, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useSpeechSearch } from '../../hooks/useSpeechSearch'
import { parseVoiceTranscript } from '../../lib/voiceSearchCommands'
import { propertySearchHref } from '../../lib/searchParams'
import { delay, preloadSpeechVoices, speakSequence, speakText, stopSpeaking } from '../../lib/speechSynthesis'

const LISTEN_PREP_MS = 1600
const MAX_MISS_ATTEMPTS = 2

export type HeroVoicePhase = 'speaking' | 'listening' | 'success' | 'unrecognized' | 'error'

export type HeroVoiceConversation = {
  active: boolean
  phase: HeroVoicePhase | 'idle'
  listening: boolean
  heard: string
  errorKey: string
  mode?: 'demo' | 'realtime'
  assistantLine?: string
}

type HeroVoiceDemoButtonProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConversationChange?: (state: HeroVoiceConversation) => void
  cancelRef?: MutableRefObject<(() => void) | null>
  retryRef?: MutableRefObject<(() => void) | null>
}

/** Julia robot: Web Speech API del navegador (demo gratis, sin OpenAI). */
export function HeroVoiceDemoButton({
  open,
  onOpenChange,
  onConversationChange,
  cancelRef,
  retryRef,
}: HeroVoiceDemoButtonProps) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const flowIdRef = useRef(0)
  const openRef = useRef(false)
  const beginListeningRef = useRef<() => void>(() => {})
  const handleMissRef = useRef<() => void>(() => {})
  const missAttemptsRef = useRef(0)
  const closeRefInternal = useRef<() => void>(() => {})
  const supportedRef = useRef(false)
  const startRef = useRef<() => void>(() => {})
  const stopRef = useRef<() => void>(() => {})

  const [phase, setPhase] = useState<HeroVoicePhase>('speaking')
  const [heard, setHeard] = useState('')
  const [errorKey, setErrorKey] = useState('')

  useLayoutEffect(() => {
    openRef.current = open
  })

  const beginListening = useCallback(() => {
    stopSpeaking()
    if (!supportedRef.current) {
      void speakText(t('hero.voice.errors.unsupported'), i18n.language).then(() => {
        closeRefInternal.current()
      })
      return
    }
    setHeard('')
    setErrorKey('')
    setPhase('listening')
    startRef.current()
  }, [i18n.language, t])

  useLayoutEffect(() => {
    beginListeningRef.current = beginListening
  })

  const handleTranscript = useCallback(
    async (transcript: string) => {
      stopRef.current()
      const trimmed = transcript.trim()
      setHeard(trimmed)

      if (!trimmed) {
        handleMissRef.current()
        return
      }

      const filters = parseVoiceTranscript(trimmed)
      if (!filters) {
        handleMissRef.current()
        return
      }

      missAttemptsRef.current = 0

      setPhase('success')
      await speakSequence(
        [t('hero.voice.successSpeak'), t('hero.voice.successSpeakFollowUp')],
        i18n.language,
      )
      if (!openRef.current) return
      onOpenChange(false)
      navigate(propertySearchHref(filters))
    },
    [i18n.language, navigate, onOpenChange, t],
  )

  const handleError = useCallback(
    (code: string) => {
      if (!openRef.current) return

      if (code === 'aborted') return

      if (code === 'unsupported') {
        void speakText(t('hero.voice.errors.unsupported'), i18n.language).then(() => {
          closeRefInternal.current()
        })
        return
      }

      if (code === 'not-allowed' || code === 'service-not-allowed') {
        void speakText(t('hero.voice.errors.denied'), i18n.language).then(() => {
          closeRefInternal.current()
        })
        return
      }

      if (code === 'no-speech') {
        void handleMissRef.current()
        return
      }

      void speakText(t('hero.voice.errors.generic'), i18n.language).then(() => {
        closeRefInternal.current()
      })
    },
    [i18n.language, t],
  )

  const { supported, start, stop, isListening } = useSpeechSearch({
    lang: i18n.language,
    onResult: handleTranscript,
    onError: handleError,
  })

  useLayoutEffect(() => {
    supportedRef.current = supported
    startRef.current = start
    stopRef.current = stop
  })

  const cancelSession = useCallback(() => {
    flowIdRef.current += 1
    missAttemptsRef.current = 0
    stopSpeaking()
    stop()
    setPhase('speaking')
    setHeard('')
    setErrorKey('')
  }, [stop])

  const close = useCallback(() => {
    cancelSession()
    onOpenChange(false)
  }, [cancelSession, onOpenChange])

  useLayoutEffect(() => {
    closeRefInternal.current = close
  })

  const handleMiss = useCallback(async () => {
    if (!openRef.current) return

    missAttemptsRef.current += 1
    if (missAttemptsRef.current > MAX_MISS_ATTEMPTS) {
      await speakText(t('hero.voice.tooManyAttemptsSpeak'), i18n.language)
      close()
      return
    }

    setPhase('unrecognized')
    await speakText(t('hero.voice.unrecognizedSpeak'), i18n.language)
    await delay(900)
    if (openRef.current) beginListeningRef.current()
  }, [close, i18n.language, t])

  useLayoutEffect(() => {
    handleMissRef.current = () => {
      void handleMiss()
    }
  })

  const runIntroFlow = useCallback(async () => {
    const flowId = flowIdRef.current + 1
    flowIdRef.current = flowId
    const shouldContinue = () => flowId === flowIdRef.current && openRef.current

    setPhase('speaking')
    setHeard('')
    setErrorKey('')

    if (!supported) {
      await speakText(t('hero.voice.errors.unsupported'), i18n.language)
      close()
      return
    }

    await speakSequence(
      [t('hero.voice.greeting'), t('hero.voice.prompt')],
      i18n.language,
      280,
      shouldContinue,
    )

    if (!shouldContinue()) return

    await delay(LISTEN_PREP_MS)
    if (!shouldContinue()) return

    beginListeningRef.current()
  }, [close, i18n.language, supported, t])

  useEffect(() => {
    preloadSpeechVoices()
  }, [])

  useEffect(() => {
    onConversationChange?.({
      active: open,
      phase: open ? phase : 'idle',
      listening: open && isListening,
      heard,
      errorKey,
      mode: 'demo',
    })
  }, [open, phase, isListening, heard, errorKey, onConversationChange])

  useEffect(() => {
    if (cancelRef) cancelRef.current = close
    return () => {
      if (cancelRef) cancelRef.current = null
    }
  }, [cancelRef, close])

  useEffect(() => {
    if (retryRef) retryRef.current = () => void runIntroFlow()
    return () => {
      if (retryRef) retryRef.current = null
    }
  }, [retryRef, runIntroFlow])

  useEffect(() => {
    return () => {
      onConversationChange?.({
        active: false,
        phase: 'idle',
        listening: false,
        heard: '',
        errorKey: '',
        mode: 'demo',
      })
    }
  }, [onConversationChange])

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => void runIntroFlow(), 0)
    return () => {
      window.clearTimeout(id)
      cancelSession()
    }
  }, [open, runIntroFlow, cancelSession])

  return (
    <button
      type="button"
      onClick={() => (open ? close() : onOpenChange(true))}
      aria-expanded={open}
      aria-controls="hero-voice-search-panel"
      aria-label={t('hero.voice.button')}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-on-dark text-grafito transition-colors hover:bg-marca aria-expanded:bg-marca aria-expanded:text-on-marca"
    >
      <MicIcon active={open} />
    </button>
  )
}

function MicIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden
      className={clsx('h-5 w-5', active && 'scale-110')}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3z" />
      <path d="M19 11a7 7 0 0 1-14 0M12 18v3" strokeLinecap="round" />
    </svg>
  )
}

