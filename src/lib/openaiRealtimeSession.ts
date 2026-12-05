import {
  JULIA_IDLE_GRACE_MS,
  JULIA_IDLE_NUDGE_MS,
  JULIA_IDLE_TIMEOUT_MS,
  JULIA_MAX_SESSION_MS,
} from './juliaRealtimeConfig'
import { createStreamAnalyser, type StreamAnalyser } from './audioAnalyser'

type RealtimeServerEvent = {
  type: string
  transcript?: string
  delta?: string
  response_id?: string
  error?: { message?: string; code?: string; type?: string }
  response?: {
    id?: string
    status?: string
    output?: Array<{
      type?: string
      name?: string
      call_id?: string
      arguments?: string
    }>
  }
}

/** Errores esperables al cancelar turnos del tour; no deben mostrar "Intentar de nuevo". */
function isBenignRealtimeError(error?: { message?: string; code?: string; type?: string }) {
  const msg = (error?.message || '').toLowerCase()
  const code = (error?.code || '').toLowerCase()
  return (
    code.includes('cancel') ||
    msg.includes('cancel') ||
    msg.includes('no active response') ||
    msg.includes('not active') ||
    msg.includes('already completed') ||
    msg.includes('conversation already has an active response')
  )
}

async function acquireMicrophone(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('MIC_UNSUPPORTED: Este navegador no permite acceso al micrófono.')
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    })
  } catch (error) {
    // Algunos dispositivos rechazan constraints avanzados; reintentar simple.
    const name = error instanceof DOMException ? error.name : ''
    if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
      return navigator.mediaDevices.getUserMedia({ audio: true })
    }

    if (error instanceof DOMException) {
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        throw new Error('MIC_DENIED: Permiso del micrófono denegado.', { cause: error })
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        throw new Error('MIC_NOT_FOUND: No se encontró un micrófono conectado.', { cause: error })
      }
      if (name === 'NotReadableError' || name === 'TrackStartError') {
        throw new Error('MIC_BUSY: El micrófono está en uso por otra app.', { cause: error })
      }
      throw new Error(`MIC_FAILED: ${error.message || name}`, { cause: error })
    }

    throw error instanceof Error ? error : new Error('MIC_FAILED: No se pudo abrir el micrófono.')
  }
}

/** Espera candidatos ICE para mandar un SDP completo al backend. */
function waitForIceGathering(pc: RTCPeerConnection, timeoutMs = 2500): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve()

  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer)
      pc.removeEventListener('icegatheringstatechange', onState)
      resolve()
    }
    const onState = () => {
      if (pc.iceGatheringState === 'complete') done()
    }
    const timer = window.setTimeout(done, timeoutMs)
    pc.addEventListener('icegatheringstatechange', onState)
  })
}

export type RealtimeSessionCallbacks = {
  onConnecting?: () => void
  onReady?: () => void
  onSpeaking?: () => void
  onListening?: () => void
  onUserTranscript?: (text: string) => void
  onAssistantTranscript?: (text: string) => void
  onError?: (message: string) => void
  onIdleTimeout?: () => void
  onToolCall?: (
    name: string,
    args: Record<string, unknown>,
    callId: string,
  ) => Promise<Record<string, unknown>> | Record<string, unknown>
  /** Tour automático: el cliente controla visuals + voz paso a paso. */
  onAutoTour?: () => Promise<void>
}

export class OpenAIRealtimeSession {
  private pc: RTCPeerConnection | null = null
  private dc: RTCDataChannel | null = null
  private localStream: MediaStream | null = null
  private audioEl: HTMLAudioElement | null = null
  private assistantBuffer = ''
  private closed = false
  private language: string
  private callbacks: RealtimeSessionCallbacks
  private idleTimer = 0
  private idleNudgeTimer = 0
  private idleNudged = false
  private maxTimer = 0
  private micTrack: MediaStreamTrack | null = null
  private audioContext: AudioContext | null = null
  private inputAnalyserRef: StreamAnalyser | null = null
  private outputAnalyserRef: StreamAnalyser | null = null
  private speakWaitResolve: (() => void) | null = null
  private speakWaitTimer = 0
  private speakWaitFallbackTimer = 0
  private speakGen = 0
  private speakAudioStarted = false
  private speakResponseDone = false
  private speakBoundResponseId: string | null = null
  private speakAwaitingCreated = false
  private speakEarliestResolveAt = 0
  private autoTourRunning = false
  private responseActive = false

  constructor(language: string, callbacks: RealtimeSessionCallbacks = {}) {
    this.language = language
    this.callbacks = callbacks
  }

  async start() {
    this.closed = false
    this.callbacks.onConnecting?.()

    // 1) Mic primero: si falla, no gastamos WebRTC.
    const ms = await acquireMicrophone()
    if (this.closed) {
      ms.getTracks().forEach((t) => t.stop())
      return
    }
    this.localStream = ms
    this.micTrack = ms.getAudioTracks()[0] ?? null

    const pc = new RTCPeerConnection()
    this.pc = pc

    const AudioCtx =
      window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    this.audioContext = AudioCtx ? new AudioCtx() : null
    this.inputAnalyserRef = this.audioContext ? createStreamAnalyser(ms, this.audioContext) : null

    const audioEl = document.createElement('audio')
    audioEl.autoplay = true
    audioEl.setAttribute('playsinline', 'true')
    audioEl.style.position = 'fixed'
    audioEl.style.width = '0'
    audioEl.style.height = '0'
    audioEl.style.opacity = '0'
    audioEl.style.pointerEvents = 'none'
    audioEl.setAttribute('aria-hidden', 'true')
    document.body.appendChild(audioEl)
    this.audioEl = audioEl

    pc.ontrack = (e) => {
      if (this.closed) return
      const stream = e.streams[0]
      audioEl.srcObject = stream
      void audioEl.play().catch(() => {})
      void this.audioContext?.resume().catch(() => {})
      this.outputAnalyserRef?.dispose()
      this.outputAnalyserRef = this.audioContext
        ? createStreamAnalyser(stream, this.audioContext)
        : null
    }

    ms.getTracks().forEach((track) => pc.addTrack(track, ms))

    const dc = pc.createDataChannel('oai-events')
    this.dc = dc

    dc.addEventListener('open', () => {
      if (this.closed) return
      // Session config ya viajó en el handshake del servidor.
      this.callbacks.onReady?.()
      this.callbacks.onListening?.()
      this.bumpIdle('user')
      this.extendMaxSession()

      // Saludo de piso de ventas (1 frase). Sin esto Julia espera en silencio facturando input.
      this.send({
        type: 'response.create',
        response: {
          instructions: this.language.startsWith('en')
            ? 'You are on the showroom floor. Say only, warmly: Hi, I am Julia — welcome to Hougar. Are you looking for an apartment, a house, or a specific neighborhood?'
            : 'Estás en el showroom. Decí solo, con calidez: Hola, soy Julia — bienvenido a Hougar. ¿Buscás departamento, casa o algún barrio en especial?',
        },
      })
    })

    dc.addEventListener('message', (e) => {
      if (this.closed) return
      void this.handleServerEvent(JSON.parse(e.data as string) as RealtimeServerEvent)
    })

    const offer = await pc.createOffer()
    if (this.closed) return
    await pc.setLocalDescription(offer)
    await waitForIceGathering(pc)
    if (this.closed) return

    const localSdp = pc.localDescription?.sdp || offer.sdp
    if (!localSdp) throw new Error('WEBRTC_FAILED: No se pudo armar el SDP offer')

    // 2) Handshake unificado vía nuestro backend (la API key no sale del server).
    const sdpRes = await fetch('/api/realtime-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: this.language, sdp: localSdp }),
    })

    const payload = (await sdpRes.json().catch(() => null)) as {
      sdp?: string
      error?: string
    } | null

    if (!sdpRes.ok || !payload?.sdp) {
      throw new Error(
        `WEBRTC_FAILED: ${payload?.error || 'Falló la conexión de voz con el servidor'}`,
      )
    }

    if (this.closed) return
    await pc.setRemoteDescription({
      type: 'answer',
      sdp: payload.sdp,
    })
  }

  /**
   * Hace hablar a Julia y espera a que el audio termine de reproducirse
   * (`output_audio_buffer.stopped`). `response.done` solo indica fin de generación.
   */
  speakAndWait(instructions: string, timeoutMs = 45000, minHoldMs = 0): Promise<void> {
    if (this.closed || this.dc?.readyState !== 'open') return Promise.resolve()

    return new Promise((resolve) => {
      // Solo cancelar si hay un turno activo; si no, la API tira error y la UI muestra "Intentar de nuevo".
      if (this.responseActive) {
        this.send({ type: 'response.cancel' })
        this.responseActive = false
      }
      this.resolveSpeakWait()

      const gen = ++this.speakGen
      this.speakAudioStarted = false
      this.speakResponseDone = false
      this.speakBoundResponseId = null
      this.speakAwaitingCreated = true
      this.speakEarliestResolveAt = Date.now() + Math.max(0, minHoldMs)
      this.speakWaitResolve = () => {
        if (this.speakGen !== gen) return
        this.speakWaitResolve = null
        window.clearTimeout(this.speakWaitTimer)
        window.clearTimeout(this.speakWaitFallbackTimer)
        resolve()
      }

      window.clearTimeout(this.speakWaitTimer)
      window.clearTimeout(this.speakWaitFallbackTimer)

      this.responseActive = true
      this.send({
        type: 'response.create',
        response: {
          instructions,
          tool_choice: 'none',
        },
      })

      // Hard cap: si nunca llega stopped, no bloquear el tour por siempre.
      this.speakWaitTimer = window.setTimeout(() => {
        if (this.speakGen === gen) this.resolveSpeakWait()
      }, Math.max(timeoutMs, minHoldMs + 4000))
    })
  }

  private resolveSpeakWait() {
    window.clearTimeout(this.speakWaitTimer)
    window.clearTimeout(this.speakWaitFallbackTimer)
    const resolve = this.speakWaitResolve
    this.speakWaitResolve = null
    this.speakAwaitingCreated = false
    resolve?.()
  }

  /** Resuelve solo cuando el audio de ESTA locución terminó de sonar. */
  private finishSpeakWaitIfReady() {
    if (!this.speakWaitResolve) return
    const wait = Math.max(0, this.speakEarliestResolveAt - Date.now())
    if (wait > 0) {
      window.clearTimeout(this.speakWaitFallbackTimer)
      this.speakWaitFallbackTimer = window.setTimeout(() => {
        this.resolveSpeakWait()
      }, wait)
      return
    }
    this.resolveSpeakWait()
  }

  private isCurrentSpeakEvent(event: RealtimeServerEvent) {
    if (!this.speakWaitResolve) return false
    const eventResponseId = event.response_id || event.response?.id
    // Eventos de un response anterior (p. ej. tras cancel) no deben liberar el wait actual.
    if (this.speakBoundResponseId && eventResponseId && eventResponseId !== this.speakBoundResponseId) {
      return false
    }
    return true
  }

  /** Marca progreso del speakAndWait según eventos de audio reales. */
  private noteSpeakProgress(
    kind: 'audio_started' | 'audio_stopped' | 'response_done',
    event?: RealtimeServerEvent,
  ) {
    if (!this.speakWaitResolve) return
    if (event && !this.isCurrentSpeakEvent(event)) return

    if (kind === 'audio_started') {
      this.speakAudioStarted = true
      window.clearTimeout(this.speakWaitFallbackTimer)
      return
    }

    if (kind === 'response_done') {
      // Cancelados / incompletos: ignorar (suele ser el turno anterior).
      if (event?.response?.status === 'cancelled' || event?.response?.status === 'failed') {
        return
      }
      this.speakResponseDone = true
      // Sin evidencia de audio: esperar bastante (WebRTC a veces atrasa started).
      // Nunca liberar a los 450ms: eso adelantaba el tour mientras Julia seguía hablando.
      if (!this.speakAudioStarted) {
        window.clearTimeout(this.speakWaitFallbackTimer)
        this.speakWaitFallbackTimer = window.setTimeout(() => {
          if (!this.speakAudioStarted && this.speakResponseDone) {
            this.finishSpeakWaitIfReady()
          }
        }, 2800)
      }
      return
    }

    // audio_stopped: fin real de la locución en WebRTC.
    // Exigir que haya empezado audio de ESTE turno (evita stopped residual del cancel).
    if (this.speakAudioStarted) {
      this.finishSpeakWaitIfReady()
    } else if (this.speakResponseDone && this.speakBoundResponseId) {
      // Respuesta muda / sin buffer events: liberar con cuidado.
      this.finishSpeakWaitIfReady()
    }
  }

  stop() {
    this.closed = true
    this.autoTourRunning = false
    this.speakGen += 1
    this.resolveSpeakWait()
    window.clearTimeout(this.idleTimer)
    window.clearTimeout(this.idleNudgeTimer)
    window.clearTimeout(this.maxTimer)
    this.idleNudged = false
    try {
      this.dc?.close()
    } catch {
      /* ignore */
    }
    this.dc = null

    this.localStream?.getTracks().forEach((t) => t.stop())
    this.localStream = null
    this.micTrack = null

    try {
      this.pc?.close()
    } catch {
      /* ignore */
    }
    this.pc = null

    if (this.audioEl) {
      this.audioEl.pause()
      this.audioEl.srcObject = null
      this.audioEl.remove()
      this.audioEl = null
    }

    this.inputAnalyserRef?.dispose()
    this.inputAnalyserRef = null
    this.outputAnalyserRef?.dispose()
    this.outputAnalyserRef = null
    if (this.audioContext) {
      void this.audioContext.close().catch(() => {})
      this.audioContext = null
    }
  }

  getInputAnalyser(): AnalyserNode | null {
    return this.inputAnalyserRef?.analyser ?? null
  }

  getOutputAnalyser(): AnalyserNode | null {
    return this.outputAnalyserRef?.analyser ?? null
  }

  /** Mantiene viva la sesión al navegar: idle, AudioContext y playback remoto. */
  keepAlive() {
    if (this.closed) return
    this.bumpIdle('user')
    this.extendMaxSession()
    void this.audioContext?.resume().catch(() => {})
    if (this.audioEl?.srcObject) {
      void this.audioEl.play().catch(() => {})
    }
  }

  /**
   * `user` = actividad del cliente (habla / navegación) → reinicia ciclo completo.
   * `system` = Julia habló (incl. nudge) → si ya hubo nudge, solo mantiene la grace de cierre.
   */
  private bumpIdle(source: 'user' | 'system' = 'system') {
    window.clearTimeout(this.idleTimer)
    window.clearTimeout(this.idleNudgeTimer)

    if (source === 'user' || !this.idleNudged) {
      this.idleNudged = false
      this.idleNudgeTimer = window.setTimeout(() => {
        this.softIdleNudge()
      }, JULIA_IDLE_NUDGE_MS)
      this.idleTimer = window.setTimeout(() => {
        this.callbacks.onIdleTimeout?.()
      }, JULIA_IDLE_TIMEOUT_MS)
      return
    }

    // Tras el nudge: no reiniciar 90s enteros; cerrar si no hay respuesta del cliente.
    this.idleTimer = window.setTimeout(() => {
      this.callbacks.onIdleTimeout?.()
    }, JULIA_IDLE_GRACE_MS)
  }

  private softIdleNudge() {
    if (this.closed || this.idleNudged || this.autoTourRunning) return
    if (this.speakWaitResolve || this.responseActive) {
      this.idleNudgeTimer = window.setTimeout(() => this.softIdleNudge(), 4000)
      return
    }

    this.idleNudged = true
    this.send({
      type: 'response.create',
      response: {
        instructions: this.language.startsWith('en')
          ? 'Say only, warmly and briefly: Are you still there? I can keep helping you find a place.'
          : 'Decí solo, con calidez y breve: ¿Seguís ahí? Puedo seguir ayudándote a encontrar algo.',
      },
    })
  }

  private extendMaxSession() {
    window.clearTimeout(this.maxTimer)
    this.maxTimer = window.setTimeout(() => {
      this.callbacks.onIdleTimeout?.()
    }, JULIA_MAX_SESSION_MS)
  }

  private setMicEnabled(enabled: boolean) {
    if (this.micTrack) this.micTrack.enabled = enabled
  }

  private send(event: Record<string, unknown>) {
    if (this.closed || this.dc?.readyState !== 'open') return
    this.dc.send(JSON.stringify(event))
  }

  private async handleServerEvent(event: RealtimeServerEvent) {
    if (this.closed) return

    switch (event.type) {
      case 'error':
        if (isBenignRealtimeError(event.error)) {
          // Habitual al cancelar entre frases del tour; no tumbar la sesión.
          console.debug('[julia-realtime] benign error', event.error?.message || event.error?.code)
          break
        }
        // Durante el tour, no interrumpir la demo por errores no críticos de turno.
        if (this.autoTourRunning) {
          console.warn('[julia-realtime] tour error ignored', event.error?.message || event.error)
          break
        }
        // Errores de turno no deben matar toda la sesión ni mostrar "micrófono".
        console.warn('[julia-realtime] session error', event.error?.message || event.error)
        break

      case 'response.created': {
        this.responseActive = true
        const createdId = event.response?.id
        if (this.speakAwaitingCreated) {
          this.speakAwaitingCreated = false
          this.speakBoundResponseId = createdId || `gen-${this.speakGen}`
        }
        break
      }

      case 'input_audio_buffer.speech_started':
        this.bumpIdle('user')
        if (!this.autoTourRunning && !this.speakWaitResolve) this.callbacks.onListening?.()
        break

      case 'output_audio_buffer.started':
        this.setMicEnabled(false)
        this.callbacks.onSpeaking?.()
        this.noteSpeakProgress('audio_started', event)
        break

      case 'response.output_audio.delta':
      case 'response.audio.delta':
        this.setMicEnabled(false)
        this.callbacks.onSpeaking?.()
        this.noteSpeakProgress('audio_started', event)
        break

      case 'output_audio_buffer.stopped':
        this.bumpIdle()
        this.noteSpeakProgress('audio_stopped', event)
        // Mic solo tras drenar el buffer; si no, el VAD corta a Julia a mitad de frase.
        if (!this.speakWaitResolve) {
          this.setMicEnabled(true)
          if (!this.autoTourRunning) this.callbacks.onListening?.()
        }
        break

      case 'response.done': {
        const status = event.response?.status
        if (status !== 'cancelled' && status !== 'failed') {
          this.responseActive = false
        }
        const hasFunctionCall = event.response?.output?.some((item) => item.type === 'function_call')
        this.bumpIdle()
        if (!hasFunctionCall) {
          this.noteSpeakProgress('response_done', event)
        }
        // No reactivar mic acá: response.done ≠ audio terminado en WebRTC.
        if (!this.speakWaitResolve && !this.autoTourRunning && status !== 'cancelled') {
          this.setMicEnabled(true)
          this.callbacks.onListening?.()
        }
        break
      }

      case 'response.output_audio_transcript.delta':
      case 'response.audio_transcript.delta':
        if (event.delta) {
          this.assistantBuffer += event.delta
          this.callbacks.onAssistantTranscript?.(this.assistantBuffer)
          // En WebRTC a veces no llegan deltas de audio; el transcript sí prueba que habla.
          this.noteSpeakProgress('audio_started', event)
          this.setMicEnabled(false)
          this.callbacks.onSpeaking?.()
        }
        break

      case 'response.output_audio_transcript.done':
      case 'response.audio_transcript.done':
        this.assistantBuffer = ''
        break

      default:
        break
    }

    if (event.type === 'response.done' && event.response?.output) {
      for (const item of event.response.output) {
        if (item.type !== 'function_call' || !item.name || !item.call_id) continue
        let args: Record<string, unknown>
        try {
          args = JSON.parse(item.arguments || '{}') as Record<string, unknown>
        } catch {
          args = {}
        }

        const result = (await this.callbacks.onToolCall?.(item.name, args, item.call_id)) ?? {
          ok: true,
        }

        this.send({
          type: 'conversation.item.create',
          item: {
            type: 'function_call_output',
            call_id: item.call_id,
            output: JSON.stringify(result),
          },
        })

        // Tour automático: el provider maneja visuals + voz; no pedimos advance al modelo.
        if (result.autoTour && this.callbacks.onAutoTour) {
          this.autoTourRunning = true
          try {
            await this.callbacks.onAutoTour()
          } catch (error) {
            console.error('[julia-realtime] auto tour failed', error)
          } finally {
            this.autoTourRunning = false
            this.setMicEnabled(true)
            this.callbacks.onListening?.()
          }
          continue
        }

        this.send({
          type: 'response.create',
          response: {
            instructions: followUpInstructions(this.language, item.name, result),
          },
        })
      }
    }
  }
}

function followUpInstructions(
  language: string,
  toolName: string,
  result: Record<string, unknown>,
): string {
  const en = language.startsWith('en')

  if (toolName === 'search_properties') {
    const count = typeof result.count === 'number' ? result.count : 0
    if (count === 0) {
      return en
        ? 'No matches. Say so honestly in one sentence, suggest widening budget, zone, or rooms, then ask which to relax. Stay ready to listen.'
        : 'Sin resultados. Decilo con honestidad en una oración, proponé ampliar presupuesto, zona o ambientes, y preguntá qué aflojamos. Quedate lista para escuchar.'
    }
    if (count === 1) {
      return en
        ? 'Exactly one match. Pitch it with priceLabel/zone/pitch from samples, offer to open it (open_property) or take contact details. One short turn.'
        : 'Hay una sola opción. Recomendala con priceLabel/zona/pitch de samples, ofrecé abrirla (open_property) o dejar datos. Un turno corto.'
    }
    return en
      ? `Found ${count} homes. Recommend the best 1 (and optionally a second) using samples’ pitch/priceLabel — do not list them all. Ask which to open or highlight. One short turn.`
      : `Encontré ${count} opciones. Recomendá la mejor 1 (y si cabe una alternativa) con pitch/priceLabel de samples — no enumeres todas. Preguntá cuál abrimos o destacamos. Un turno corto.`
  }

  if (toolName === 'highlight_property' || toolName === 'open_property') {
    return en
      ? 'Confirm you are showing that home. Mention 1 real highlight from the tool result (pitch or amenity). Offer gallery (control_gallery play/open) or to leave an inquiry. One short turn.'
      : 'Confirmá que están mirando esa unidad. Mencioná 1 punto real del resultado (pitch o amenity). Ofrecé galería (control_gallery play/open) o dejar la consulta. Un turno corto.'
  }

  if (toolName === 'control_gallery') {
    return en
      ? 'You are guiding the photo tour. Narrate 1 real detail, then ask if they like it or want to inquire. Stay ready to listen.'
      : 'Estás guiando el recorrido de fotos. Narrá 1 detalle real y preguntá si les gusta o quieren consultar. Quedate lista para escuchar.'
  }

  if (toolName === 'open_contact') {
    const fields = (result.fields ?? {}) as Record<string, unknown>
    const name = typeof fields.name === 'string' ? fields.name : ''
    const email = typeof fields.email === 'string' ? fields.email : ''
    const phone = typeof fields.phone === 'string' ? fields.phone : ''
    const missing = Array.isArray(result.missing) ? result.missing.join(', ') : ''
    const written = result.written === true

    if (en) {
      return [
        written
          ? 'The inquiry form on screen was filled — like writing their card at the desk.'
          : 'The form opened but inputs may still be empty — call open_contact again with the same fields before continuing.',
        name || email || phone
          ? `Read back briefly: ${[name && `name ${name}`, email && `email ${email}`, phone && `phone ${phone}`].filter(Boolean).join('; ')}.`
          : 'Say the form is open for their details.',
        missing ? `Ask for missing: ${missing}. Do not claim it is ready.` : 'Ask if spelling looks correct.',
        'If wrong, they can edit on screen. submit_contact_form only after clear verbal yes and empty missing.',
      ]
        .filter(Boolean)
        .join(' ')
    }

    return [
      written
        ? 'Quedó anotado en el formulario en pantalla — como la ficha del cliente en el mostrador.'
        : 'El formulario se abrió pero los inputs pueden seguir vacíos: volvé a llamar open_contact con los mismos datos antes de seguir.',
      name || email || phone
        ? `Repetí en voz alta: ${[name && `nombre ${name}`, email && `email ${email}`, phone && `teléfono ${phone}`].filter(Boolean).join('; ')}.`
        : 'Decí que el formulario quedó abierto para sus datos.',
      missing ? `Pedí lo que falta: ${missing}. No digas que está listo.` : 'Preguntá si está bien escrito.',
      'Si hay un error, que lo editen en pantalla. submit_contact_form solo tras un “sí, enviá” claro y missing vacío.',
    ]
      .filter(Boolean)
      .join(' ')
  }

  if (toolName === 'submit_contact_form') {
    if (result.submitted === true) {
      return en
        ? 'Confirm warmly in one sentence that the inquiry was sent and the team will follow up. Offer further help. Stay ready to listen.'
        : 'Confirmá con calidez en una oración que la consulta quedó enviada y el equipo va a contactarlos. Ofrecé seguir ayudando. Quedate lista para escuchar.'
    }

    const missing = Array.isArray(result.missing) ? result.missing.join(', ') : ''
    return en
      ? `The form was NOT sent. ${missing ? `Ask for: ${missing}.` : 'Ask them to complete the visible fields.'} Do not claim it was submitted.`
      : `El formulario NO se envió. ${missing ? `Pedí: ${missing}.` : 'Pedile que complete los campos visibles.'} No digas que se envió.`
  }

  if (toolName === 'site_tour') {
    if (result.stopped) {
      return en
        ? 'Acknowledge the product demo stopped. Offer to help find a rental. One short sentence.'
        : 'Confirmá que frenaste la demo del producto. Ofrecé ayudar a buscar un alquiler. Una oración corta.'
    }

    return en
      ? 'Product demo finished. Ask if they want a custom demo or to look for a rental. One short sentence.'
      : 'La demo del producto terminó. Preguntá si quieren una demo a medida o buscar un alquiler. Una oración corta.'
  }

  return en
    ? 'Confirm the action in one short sentence and propose the next sales step. Stay ready to listen.'
    : 'Confirmá la acción en una oración corta y proponé el siguiente paso de venta. Quedate lista para escuchar.'
}
