import clsx from 'clsx'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useAudioWaveform } from '../../hooks/useAudioWaveform'

const HEADER_WAVE_BARS = 18

const HEADER_BAND_COLORS = ['#c8902e', '#e2b96a', '#f1ece3', '#86a283'] as const

/**
 * Slot del header que reemplaza idioma/tema mientras Julia está activa:
 * ondas reales compactas + cruz para cancelar en cualquier momento.
 */
export function HeaderJuliaControl({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { conversation, close, getInputAnalyser, getOutputAnalyser } = useJuliaVoice()
  const { phase } = conversation
  const isSpeaking = phase === 'speaking'
  const isLive = phase === 'listening' || isSpeaking
  const analyserGetter = isSpeaking ? getOutputAnalyser : getInputAnalyser
  const levels = useAudioWaveform(analyserGetter, isLive || conversation.active, HEADER_WAVE_BARS)

  return (
    <div
      className={clsx(
        'flex h-10 items-center gap-2 bg-grafito pl-3 pr-1 text-on-dark',
        className,
      )}
    >
      <span className="plate text-[0.7rem] text-marca">Julia</span>
      <div className="header-julia__wave" aria-hidden>
        <HeaderWaveCanvas levels={levels} />
      </div>
      <button
        type="button"
        onClick={close}
        aria-label={t('hero.voice.cancel')}
        className="inline-flex h-8 w-8 items-center justify-center text-on-dark-2 transition hover:bg-white/10 hover:text-on-dark"
      >
        <CloseIcon />
      </button>
    </div>
  )
}

function HeaderWaveCanvas({ levels }: { levels: number[] }) {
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
    const gap = Math.max(1, slot * 0.4)
    const barWidth = Math.max(1.2, slot - gap)
    const radius = Math.min(1.2, barWidth / 2)
    const baseline = height * 0.85
    const maxH = height * 0.78

    levels.forEach((level, i) => {
      const energy = Math.min(1, Math.max(0, level))
      const barHeight = Math.max(2, energy * maxH)
      const x = i * slot + gap / 2
      const y = baseline - barHeight
      const t = barCount <= 1 ? 0 : i / (barCount - 1)
      const colorIndex = Math.min(
        HEADER_BAND_COLORS.length - 1,
        Math.floor(t * (HEADER_BAND_COLORS.length - 1)),
      )
      const band = HEADER_BAND_COLORS[colorIndex]!
      const grad = ctx.createLinearGradient(0, y, 0, baseline)
      grad.addColorStop(0, '#f1ece3')
      grad.addColorStop(0.4, band)
      grad.addColorStop(1, `${band}66`)
      ctx.fillStyle = grad
      ctx.shadowColor = energy > 0.4 ? `${band}88` : 'transparent'
      ctx.shadowBlur = energy > 0.4 ? 4 : 0
      const r = Math.min(radius, barWidth / 2, barHeight / 2)
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.lineTo(x + barWidth - r, y)
      ctx.arcTo(x + barWidth, y, x + barWidth, y + r, r)
      ctx.lineTo(x + barWidth, y + barHeight - r)
      ctx.arcTo(x + barWidth, y + barHeight, x + barWidth - r, y + barHeight, r)
      ctx.lineTo(x + r, y + barHeight)
      ctx.arcTo(x, y + barHeight, x, y + barHeight - r, r)
      ctx.lineTo(x, y + r)
      ctx.arcTo(x, y, x + r, y, r)
      ctx.closePath()
      ctx.fill()
    })
  }, [levels])

  return <canvas ref={canvasRef} className="h-full w-full" />
}

function CloseIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}
