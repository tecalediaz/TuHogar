/** Conecta un MediaStream a un AnalyserNode para leer niveles reales de audio (Web Audio API). */
export type StreamAnalyser = {
  analyser: AnalyserNode
  dispose: () => void
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null
  const w = window as Window & { webkitAudioContext?: typeof AudioContext }
  return window.AudioContext ?? w.webkitAudioContext ?? null
}

/** Crea un AnalyserNode leyendo el stream sin alterar su reproducción (no se conecta a destination). */
export function createStreamAnalyser(
  stream: MediaStream,
  audioContext?: AudioContext,
): StreamAnalyser | null {
  const Ctor = getAudioContextCtor()
  if (!Ctor) return null
  if (stream.getAudioTracks().length === 0) return null

  const ctx = audioContext ?? new Ctor()
  const ownsContext = !audioContext

  const source = ctx.createMediaStreamSource(stream)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.75
  source.connect(analyser)

  return {
    analyser,
    dispose: () => {
      try {
        source.disconnect()
      } catch {
        /* ignore */
      }
      if (ownsContext) {
        void ctx.close().catch(() => {})
      }
    },
  }
}
