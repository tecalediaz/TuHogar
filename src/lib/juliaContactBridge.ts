import type { JuliaContactFields, JuliaContactSubmitResult } from './juliaActions'
import { mergeContactFields } from './juliaContactFields'

export type ContactFillEvent = {
  fields: JuliaContactFields
  demo?: boolean
}

export type ContactSubmitEvent = {
  demo?: boolean
}

type FillListener = (event: ContactFillEvent) => void
type SubmitListener = (event: ContactSubmitEvent) => void

/** Borrador acumulado fuera de React: sobrevive lazy-load, Strict Mode y cambios de ruta. */
let draft: JuliaContactFields | null = null

const fillListeners = new Set<FillListener>()
const submitListeners = new Set<SubmitListener>()

let fillAckResolve: ((written: boolean) => void) | null = null
let fillAckTimer = 0
let submitAckResolve: ((result: JuliaContactSubmitResult) => void) | null = null
let submitAckTimer = 0
let pushRetryTimer = 0

export function getContactDraft(): JuliaContactFields | null {
  return draft
}

export function setContactDraft(fields: JuliaContactFields | null) {
  draft = fields
}

export function clearContactDraft() {
  draft = null
}

export function mergeIntoContactDraft(next: JuliaContactFields): JuliaContactFields {
  draft = mergeContactFields(draft, next)
  return draft
}

function resolveFillAck(written: boolean) {
  window.clearTimeout(fillAckTimer)
  const resolve = fillAckResolve
  fillAckResolve = null
  resolve?.(written)
}

function resolveSubmitAck(result: JuliaContactSubmitResult) {
  window.clearTimeout(submitAckTimer)
  const resolve = submitAckResolve
  submitAckResolve = null
  resolve?.(result)
}

/** El formulario confirma que escribió los campos en los inputs. */
export function acknowledgeContactFill() {
  resolveFillAck(true)
}

/** El formulario confirma el resultado real del submit. */
export function acknowledgeContactSubmit(result: JuliaContactSubmitResult) {
  resolveSubmitAck(result)
}

export function subscribeContactForm(handlers: {
  onFill: FillListener
  onSubmit: SubmitListener
}): () => void {
  fillListeners.add(handlers.onFill)
  submitListeners.add(handlers.onSubmit)

  // Hidratar al montar Contact (aunque el push haya ocurrido antes).
  const snapshot = draft
  if (snapshot && Object.keys(snapshot).length > 0) {
    queueMicrotask(() => {
      if (fillListeners.has(handlers.onFill)) {
        handlers.onFill({ fields: snapshot })
      }
    })
  }

  return () => {
    fillListeners.delete(handlers.onFill)
    submitListeners.delete(handlers.onSubmit)
  }
}

function emitFill(fields: JuliaContactFields, demo = false): boolean {
  if (fillListeners.size === 0) return false
  const event: ContactFillEvent = { fields, demo }
  fillListeners.forEach((listener) => listener(event))
  return true
}

function emitSubmit(demo = false): boolean {
  if (submitListeners.size === 0) return false
  const event: ContactSubmitEvent = { demo }
  submitListeners.forEach((listener) => listener(event))
  return true
}

function waitForFillAck(timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    resolveFillAck(false)
    fillAckTimer = window.setTimeout(() => {
      if (fillAckResolve) {
        fillAckResolve = null
        resolve(false)
      }
    }, timeoutMs)
    fillAckResolve = (written) => {
      window.clearTimeout(fillAckTimer)
      fillAckResolve = null
      resolve(written)
    }
  })
}

function waitForSubmitAck(timeoutMs: number): Promise<JuliaContactSubmitResult> {
  return new Promise((resolve) => {
    resolveSubmitAck({
      ok: false,
      submitted: false,
      error: 'superseded',
      missing: ['name', 'email', 'phone', 'message'],
    })
    submitAckTimer = window.setTimeout(() => {
      if (submitAckResolve) {
        submitAckResolve = null
        resolve({
          ok: false,
          submitted: false,
          missing: ['name', 'email', 'phone', 'message'],
          error: 'form_not_ready',
        })
      }
    }, timeoutMs)
    submitAckResolve = (result) => {
      window.clearTimeout(submitAckTimer)
      submitAckResolve = null
      resolve(result)
    }
  })
}

function isOnContactPage() {
  return window.location.pathname === '/contacto' || window.location.pathname.endsWith('/contacto')
}

/**
 * Empuja campos al formulario esté donde esté el usuario.
 * - Guarda borrador
 * - Navega a /contacto si hace falta (pathname vivo, no closure de React)
 * - Reintenta el emit hasta que Contact confirme el write o expire el timeout
 */
export async function pushContactFill(options: {
  fields: JuliaContactFields
  demo?: boolean
  navigateToContact?: (path: string) => void
  timeoutMs?: number
}): Promise<boolean> {
  const { fields, demo = false, navigateToContact, timeoutMs = 6000 } = options
  draft = fields

  window.clearTimeout(pushRetryTimer)
  const ack = waitForFillAck(timeoutMs)

  const tryPush = () => emitFill(draft ?? fields, demo)

  tryPush()

  if (!isOnContactPage() && navigateToContact) {
    const qs = fields.propertySlug
      ? `?propiedad=${encodeURIComponent(fields.propertySlug)}`
      : ''
    navigateToContact(`/contacto${qs}`)
  }

  // Reintentos: cubre lazy Contact, Strict Mode y “ya estoy en /contacto”.
  const started = Date.now()
  const tick = () => {
    if (!fillAckResolve) return
    tryPush()
    if (Date.now() - started < timeoutMs - 80) {
      pushRetryTimer = window.setTimeout(tick, 100)
    }
  }
  pushRetryTimer = window.setTimeout(tick, 60)

  const written = await ack
  window.clearTimeout(pushRetryTimer)
  return written
}

/** Dispara submit del formulario montado; reintenta si Contact aún no escucha. */
export async function pushContactSubmit(options: {
  demo?: boolean
  navigateToContact?: (path: string) => void
  timeoutMs?: number
  /** Reaplicar borrador justo antes del submit. */
  refillDraft?: boolean
}): Promise<JuliaContactSubmitResult> {
  const { demo = false, navigateToContact, timeoutMs = 6000, refillDraft = true } = options

  if (refillDraft && draft) {
    emitFill(draft, demo)
  }

  if (!isOnContactPage() && navigateToContact) {
    const qs = draft?.propertySlug
      ? `?propiedad=${encodeURIComponent(draft.propertySlug)}`
      : ''
    navigateToContact(`/contacto${qs}`)
  }

  const ack = waitForSubmitAck(timeoutMs)
  const started = Date.now()

  const trySubmit = () => emitSubmit(demo)
  trySubmit()

  const tick = () => {
    if (!submitAckResolve) return
    if (refillDraft && draft) emitFill(draft, demo)
    trySubmit()
    if (Date.now() - started < timeoutMs - 80) {
      pushRetryTimer = window.setTimeout(tick, 120)
    }
  }
  pushRetryTimer = window.setTimeout(tick, 80)

  const result = await ack
  window.clearTimeout(pushRetryTimer)
  if (result.submitted) draft = null
  return result
}

/** Limpia timers/acks (al cerrar sesión de voz). */
export function resetContactBridge() {
  window.clearTimeout(fillAckTimer)
  window.clearTimeout(submitAckTimer)
  window.clearTimeout(pushRetryTimer)
  resolveFillAck(false)
  resolveSubmitAck({
    ok: false,
    submitted: false,
    error: 'session_stopped',
  })
  draft = null
}
