/**
 * Modo de voz de Julia.
 * - `demo`: voz robótica del navegador (gratis, sin OpenAI)
 * - `realtime`: OpenAI Realtime API (voz real, consume créditos)
 *
 * Para volver a la demo gratis: cambiá a `'demo'`.
 * En producción el micrófono no abre sesión si `JULIA_VOICE_AVAILABLE` es false.
 */
export type JuliaVoiceMode = 'demo' | 'realtime'

export const JULIA_VOICE_MODE: JuliaVoiceMode = 'realtime'

/** Producción: el mic muestra aviso y no consume créditos de OpenAI. */
export const JULIA_VOICE_AVAILABLE = false
