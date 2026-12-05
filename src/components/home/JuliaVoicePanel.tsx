import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useAudioWaveform } from '../../hooks/useAudioWaveform'
import type { HeroVoiceConversation } from '../sections/HeroVoiceDemoButton'

const BARS = 40
const COUNTDOWN = 3

/** Cuenta regresiva de escucha (modo demo). Se monta de cero en cada escucha. */
function Countdown() {
  const { t } = useTranslation()
  const [remaining, setRemaining] = useState(COUNTDOWN)
  useEffect(() => {
    const id = window.setInterval(() => setRemaining((v) => Math.max(0, v - 1)), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <p className="nums text-2xl font-bold text-marca" aria-label={t('hero.voice.listeningCountdown', { seconds: remaining })}>
      {remaining}
    </p>
  )
}

/** Barras rectas tipo vúmetro, en dorado sobre grafito. */
function Waveform({ levels }: { levels: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.round(rect.width * dpr))
    canvas.height = Math.max(1, Math.round(rect.height * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, rect.width, rect.height)
    const slot = rect.width / Math.max(1, levels.length)
    const w = Math.max(2, slot * 0.55)
    levels.forEach((level, i) => {
      const e = Math.min(1, Math.max(0, level))
      const h = Math.max(2, e * rect.height)
      ctx.fillStyle = e > 0.55 ? '#d7a24a' : e > 0.2 ? '#c8902e' : 'rgba(241,236,227,0.28)'
      ctx.fillRect(i * slot + (slot - w) / 2, (rect.height - h) / 2, w, h)
    })
  }, [levels])

  return <canvas ref={canvasRef} className="h-10 w-full" aria-hidden />
}

export function JuliaVoicePanel({
  conversation,
  onRetry,
}: {
  conversation: HeroVoiceConversation
  onRetry: () => void
}) {
  const { t } = useTranslation()
  const julia = useJuliaVoice()
  const { phase, listening, heard, errorKey, mode = 'demo', assistantLine } = conversation
  const isRealtime = mode === 'realtime'
  const isListening = listening || phase === 'listening'
  const isSpeaking = phase === 'speaking'
  const analyser = !isRealtime ? null : isSpeaking ? julia.getOutputAnalyser : julia.getInputAnalyser
  const levels = useAudioWaveform(analyser, isListening || isSpeaking, BARS)

  let line: string = t('hero.voice.title')
  if (phase === 'speaking') {
    line = isRealtime && !assistantLine ? t('hero.voice.realtime.connecting') : assistantLine || t('hero.voice.speaking')
  } else if (phase === 'listening') {
    line = isRealtime ? t('hero.voice.realtime.listeningHint') : t('hero.voice.listeningHint')
  } else if (phase === 'unrecognized') {
    line = t('hero.voice.unrecognized', { phrase: heard })
  } else if (phase === 'success') {
    line = isRealtime
      ? t('hero.voice.realtime.success', { phrase: heard || '…' })
      : t('hero.voice.success', { phrase: heard })
  } else if (phase === 'error') {
    line = t(`hero.voice.errors.${errorKey || 'generic'}`)
  }

  return (
    <div id="hero-voice-search-panel" role="region" aria-live="polite" aria-label={t('hero.voice.title')} className="flex items-center gap-4">
      <span className="plate shrink-0 bg-marca px-2 py-1 text-[0.7rem] text-on-marca">Julia</span>
      <div className="min-w-0 flex-1">
        {isListening && !isRealtime ? (
          <Countdown />
        ) : (
          <Waveform levels={levels} />
        )}
        <p className="truncate text-sm text-on-dark">{line}</p>
        {heard && phase === 'listening' ? <p className="truncate text-xs text-on-dark-2">«{heard}»</p> : null}
      </div>
      {phase === 'error' && errorKey !== 'unsupported' ? (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 border-2 border-on-dark-2 px-3 py-1.5 text-sm font-semibold text-on-dark hover:bg-white/10"
        >
          {t('hero.voice.retry')}
        </button>
      ) : null}
    </div>
  )
}
