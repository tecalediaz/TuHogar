const PREFERRED_NAMES = {
  es: [
    /google español/i,
    /google.*spanish/i,
    /paulina/i,
    /m[oó]nica/i,
    /luc[ií]a/i,
    /helena/i,
    /sabina/i,
    /espa[nñ]ol.*neural/i,
    /premium|enhanced|natural|neural/i,
  ],
  en: [
    /google us english/i,
    /google.*english.*female/i,
    /samantha/i,
    /karen/i,
    /jenny/i,
    /english.*neural/i,
    /premium|enhanced|natural|neural/i,
  ],
} as const

const LANG_PRIORITY = {
  es: ['es-AR', 'es-MX', 'es-ES', 'es-US', 'es'],
  en: ['en-US', 'en-GB', 'en-AU', 'en'],
} as const

function speechLang(lang: string) {
  return lang.startsWith('en') ? 'en-US' : 'es-AR'
}

function scoreVoice(voice: SpeechSynthesisVoice, appLang: string): number {
  const isEn = appLang.startsWith('en')
  const bucket = isEn ? 'en' : 'es'
  const priorities = LANG_PRIORITY[bucket]
  const preferred = PREFERRED_NAMES[bucket]

  let score = 0
  const lang = voice.lang.toLowerCase()
  const name = voice.name.toLowerCase()

  const langIndex = priorities.findIndex(
    (code) => lang === code.toLowerCase() || lang.startsWith(`${code.toLowerCase()}-`),
  )
  if (langIndex >= 0) score += 40 - langIndex * 6
  else if (lang.startsWith(bucket)) score += 12

  for (let i = 0; i < preferred.length; i += 1) {
    if (preferred[i].test(voice.name)) {
      score += 28 - i * 2
      break
    }
  }

  if (/female|mujer|woman/i.test(name)) score += 6
  if (voice.default) score += 2
  if (!voice.localService) score += 4

  return score
}

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) return null

  return [...voices].sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0] ?? null
}

/** 1 = velocidad normal del navegador; valores típicos útiles: 1.1–1.25 */
const SPEECH_RATE = 1.18

function runUtterance(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve()
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = speechLang(lang)
    const voice = pickVoice(lang)
    if (voice) utterance.voice = voice
    utterance.rate = SPEECH_RATE
    utterance.pitch = 1.02
    utterance.onend = () => resolve()
    utterance.onerror = () => resolve()
    window.speechSynthesis.speak(utterance)
  })
}

function waitForVoices(): Promise<void> {
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve()
  if (window.speechSynthesis.getVoices().length > 0) return Promise.resolve()

  return new Promise((resolve) => {
    const onVoices = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices)
      resolve()
    }
    window.speechSynthesis.addEventListener('voiceschanged', onVoices)
  })
}

export function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

/** Precarga voces del sistema para elegir la mejor disponible antes del saludo. */
export function preloadSpeechVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.getVoices()
}

export function stopSpeaking() {
  if (typeof window === 'undefined') return
  window.speechSynthesis.cancel()
}

export function speakText(text: string, lang: string): Promise<void> {
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve()

  stopSpeaking()
  return waitForVoices().then(() => runUtterance(text, lang))
}

export async function speakSequence(
  texts: string[],
  lang: string,
  pauseMs = 280,
  shouldContinue?: () => boolean,
) {
  for (const text of texts) {
    if (shouldContinue && !shouldContinue()) return
    await speakText(text, lang)
    if (shouldContinue && !shouldContinue()) return
    if (pauseMs > 0) await delay(pauseMs)
  }
}
