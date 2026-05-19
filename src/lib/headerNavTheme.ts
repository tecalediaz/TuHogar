import type { Theme } from './themeStorage'

export const headerNavTheme = {
  light: {
    backgroundColor: 'rgba(250,246,240,0.7)',
    backgroundColorScrolled: 'rgba(250,246,240,0.82)',
    borderColor: 'rgba(0,0,0,0.05)',
    borderColorInitial: 'rgba(0,0,0,0)',
    boxShadow: '0 4px 20px -8px rgba(28,28,28,0.12)',
    boxShadowScrolled: '0 10px 36px -14px rgba(28,28,28,0.28)',
  },
  dark: {
    backgroundColor: 'rgba(28,28,28,0.75)',
    backgroundColorScrolled: 'rgba(28,28,28,0.9)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderColorInitial: 'rgba(255,255,255,0)',
    boxShadow: '0 4px 24px -8px rgba(0,0,0,0.5)',
    boxShadowScrolled: '0 10px 40px -12px rgba(0,0,0,0.62)',
  },
} as const satisfies Record<Theme, Record<string, string>>
