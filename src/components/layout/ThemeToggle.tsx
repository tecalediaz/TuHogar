import clsx from 'clsx'
import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/ThemeProvider'

type Variant = 'header' | 'mobile'

type ThemeToggleProps = {
  variant?: Variant
}

export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { variant = 'header' },
  ref,
) {
  const { theme, toggleTheme } = useTheme()
  const { t } = useTranslation()
  const isDark = theme === 'dark'

  return (
    <button
      ref={ref}
      type="button"
      onClick={toggleTheme}
      aria-label={t('theme.toggle')}
      title={isDark ? t('theme.light') : t('theme.dark')}
      className={clsx(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition',
        variant === 'mobile'
          ? 'border border-white/20 bg-white/10 text-ivory hover:border-white/35 hover:bg-white/15'
          : 'border border-edge-strong bg-cream/90 text-carbon hover:bg-sand dark:bg-carbon/90 dark:text-cream dark:hover:bg-chocolate/80',
      )}
    >
      <span className="sr-only">{isDark ? t('theme.light') : t('theme.dark')}</span>
      {isDark ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M21 14.5A8.5 8.5 0 0 1 9.5 3a7 7 0 1 0 11.5 11.5z" />
        </svg>
      )}
    </button>
  )
})
