import clsx from 'clsx'
import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/ThemeProvider'

type Variant = 'header' | 'cell' | 'mobile'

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
        'inline-flex shrink-0 items-center justify-center transition',
        variant === 'cell' &&
          'h-full w-full text-carbon hover:bg-sand dark:text-carbon dark:hover:bg-white/5',
        variant === 'header' &&
          'h-10 w-10 rounded-full border border-edge-strong bg-cream/90 text-carbon hover:bg-sand dark:bg-white/10 dark:text-ivory dark:hover:bg-white/15',
        variant === 'mobile' &&
          'h-full w-full text-ivory hover:bg-white/10',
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
