import { useCallback, useEffect, useRef, useState, useLayoutEffect } from 'react'

type SpeechStatus = 'idle' | 'listening' | 'processing' | 'error'

type UseSpeechSearchOptions = {
  lang: string
  onResult: (transcript: string) => void
  onError?: (message: string) => void
}

function getRecognitionCtor(): (new () => SpeechRecognition) | null {
  if (typeof window === 'undefined') return null
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRecognition
    webkitSpeechRecognition?: new () => SpeechRecognition
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function useSpeechSearch({ lang, onResult, onError }: UseSpeechSearchOptions) {
  const [supported] = useState(() => getRecognitionCtor() != null)
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const onResultRef = useRef(onResult)
  const onErrorRef = useRef(onError)

  useLayoutEffect(() => {
    onResultRef.current = onResult
  })
  useLayoutEffect(() => {
    onErrorRef.current = onError
  })

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setStatus('idle')
  }, [])

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) {
      onErrorRef.current?.('unsupported')
      return
    }

    stop()

    const recognition = new Ctor()
    recognition.lang = lang.startsWith('en') ? 'en-US' : 'es-AR'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.continuous = false

    recognition.onstart = () => setStatus('listening')
    recognition.onend = () => {
      recognitionRef.current = null
      setStatus((s) => (s === 'listening' ? 'idle' : s))
    }
    recognition.onerror = (event) => {
      recognitionRef.current = null
      setStatus('error')
      onErrorRef.current?.(event.error)
      window.setTimeout(() => setStatus('idle'), 1200)
    }
    recognition.onresult = (event) => {
      setStatus('processing')
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      onResultRef.current(transcript)
      window.setTimeout(() => setStatus('idle'), 400)
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [lang, stop])

  useEffect(() => () => stop(), [stop])

  return { supported, status, start, stop, isListening: status === 'listening' }
}
