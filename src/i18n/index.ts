import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import es from './locales/es.json'
import en from './locales/en.json'

const STORAGE_KEY = 'raiz_lang'

function detectLanguage(): string {
  if (typeof window === 'undefined') return 'es'
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'es' || saved === 'en') return saved
  const browser = navigator.language.toLowerCase()
  return browser.startsWith('en') ? 'en' : 'es'
}

function applyDocumentLang(lng: string) {
  document.documentElement.lang = lng.startsWith('en') ? 'en' : 'es'
}

void i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
  },
  lng: detectLanguage(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
})

applyDocumentLang(i18n.language)

i18n.on('languageChanged', (lng) => {
  localStorage.setItem(STORAGE_KEY, lng.startsWith('en') ? 'en' : 'es')
  applyDocumentLang(lng)
})

export default i18n
