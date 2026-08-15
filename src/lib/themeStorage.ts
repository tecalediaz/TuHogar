export type Theme = 'light' | 'dark'

/** Solo se escribe cuando el usuario elige un tema a mano. */
export const THEME_STORAGE_KEY = 'hougar-theme-pref'
const LEGACY_THEME_STORAGE_KEY = 'hougar-theme'

export function getStoredTheme(): Theme | null {
  if (typeof localStorage === 'undefined') return null
  const value = localStorage.getItem(THEME_STORAGE_KEY)
  return value === 'light' || value === 'dark' ? value : null
}

export function persistTheme(theme: Theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}

export function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function resolveTheme(stored: Theme | null): Theme {
  return stored ?? getSystemTheme()
}

export function applyThemeClass(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function clearLegacyTheme() {
  localStorage.removeItem(LEGACY_THEME_STORAGE_KEY)
}
