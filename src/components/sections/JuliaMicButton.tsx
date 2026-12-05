import { useTranslation } from 'react-i18next'
import { JULIA_VOICE_AVAILABLE } from '../../config/juliaVoice'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'

/** Botón de mic para Julia (modo realtime): mic para abrir, se anima a cruz para cancelar. */
export function JuliaMicButton({ onUnavailable }: { onUnavailable?: () => void }) {
  const { t } = useTranslation()
  const { conversation, open, close } = useJuliaVoice()
  const active = conversation.active

  const handleClick = () => {
    if (!JULIA_VOICE_AVAILABLE) {
      onUnavailable?.()
      return
    }
    if (active) close()
    else open()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-expanded={JULIA_VOICE_AVAILABLE ? active : false}
      aria-controls={JULIA_VOICE_AVAILABLE ? 'hero-voice-search-panel' : undefined}
      aria-label={active ? t('hero.voice.cancel') : t('hero.voice.button')}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-on-dark text-grafito transition-colors hover:bg-marca aria-expanded:bg-marca aria-expanded:text-on-marca"
    >
      <MicToCloseIcon active={active} />
    </button>
  )
}

/** Ícono morfeado: mic en reposo, cruz cuando la sesión de voz está activa. */
function MicToCloseIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <g
        className="origin-center transition-[opacity,transform] duration-300 ease-out"
        style={{
          opacity: active ? 0 : 1,
          transform: active ? 'scale(0.6) rotate(45deg)' : 'scale(1) rotate(0deg)',
        }}
      >
        <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3z" />
        <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
      </g>
      <g
        className="origin-center transition-[opacity,transform] duration-300 ease-out"
        style={{
          opacity: active ? 1 : 0,
          transform: active ? 'scale(1) rotate(0deg)' : 'scale(0.6) rotate(-45deg)',
        }}
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </g>
    </svg>
  )
}
