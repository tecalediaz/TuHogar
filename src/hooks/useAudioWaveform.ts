import { useEffect, useRef, useState } from 'react'

const ATTACK = 0.55
const RELEASE = 0.18
const IDLE_SPEED = 1.6

/**
 * Niveles (0..1) por banda para dibujar un waveform.
 * Con `analyser` real usa amplitud de frecuencia real (Web Audio API);
 * sin analyser cae a una onda sintética "respirando" para que el panel
 * nunca se vea estático mientras conecta.
 */
export function useAudioWaveform(
  getAnalyser: (() => AnalyserNode | null) | null,
  active: boolean,
  barCount: number,
) {
  const [levels, setLevels] = useState<number[]>(() => new Array(barCount).fill(0))
  const levelsRef = useRef<number[]>(levels)
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const timeRef = useRef(0)

  useEffect(() => {
    if (!active) {
      levelsRef.current = new Array(barCount).fill(0)
      setLevels(levelsRef.current)
      return
    }

    if (levelsRef.current.length !== barCount) {
      levelsRef.current = new Array(barCount).fill(0)
    }

    let raf = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      timeRef.current += dt

      const analyser = getAnalyser?.()
      const next = levelsRef.current.slice()

      if (analyser) {
        const bins = analyser.frequencyBinCount
        if (!dataRef.current || dataRef.current.length !== bins) {
          dataRef.current = new Uint8Array(new ArrayBuffer(bins))
        }
        const data = dataRef.current
        analyser.getByteFrequencyData(data)

        // Curva logarítmica: más resolución en graves/medios (donde vive la voz).
        for (let i = 0; i < barCount; i += 1) {
          const t0 = i / barCount
          const t1 = (i + 1) / barCount
          const start = Math.floor((bins * 0.85) ** t0)
          const end = Math.max(start + 1, Math.floor((bins * 0.85) ** t1))
          let sum = 0
          let count = 0
          for (let b = start; b < end && b < bins; b += 1) {
            sum += data[b]
            count += 1
          }
          const raw = count > 0 ? sum / count / 255 : 0
          const boosted = Math.min(1, raw * 1.6)
          const prev = next[i] ?? 0
          next[i] = boosted > prev ? prev + (boosted - prev) * ATTACK : prev + (boosted - prev) * RELEASE
        }
      } else {
        // Idle tipo espectro: más energía en graves/medios, picos irregulares.
        for (let i = 0; i < barCount; i += 1) {
          const t = barCount <= 1 ? 0 : i / (barCount - 1)
          const envelope = Math.exp(-Math.pow((t - 0.28) / 0.42, 2)) * 0.75 + 0.18
          const phase = timeRef.current * IDLE_SPEED
          const flicker =
            0.55 +
            0.45 * Math.sin(phase * 2.1 + i * 0.55) * Math.sin(phase * 0.7 + i * 0.19)
          const idle = Math.min(1, envelope * flicker * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase + t * 6))))
          const prev = next[i] ?? 0
          next[i] = prev + (idle - prev) * 0.16
        }
      }

      levelsRef.current = next
      setLevels(next)
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, barCount, getAnalyser])

  return levels
}
