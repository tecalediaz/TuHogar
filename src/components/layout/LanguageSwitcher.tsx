import clsx from 'clsx'
import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'

type Variant = 'header' | 'cell' | 'mobile'

type LanguageSwitcherProps = {
  variant?: Variant
}

export const LanguageSwitcher = forwardRef<HTMLButtonElement, LanguageSwitcherProps>(
  function LanguageSwitcher({ variant = 'header' }, ref) {
    const { i18n, t } = useTranslation()
    const isEn = i18n.language.startsWith('en')

    const toggle = () => {
      void i18n.changeLanguage(isEn ? 'es' : 'en')
    }

    return (
      <button
        ref={ref}
        type="button"
        onClick={toggle}
        aria-label={t('lang.switch')}
        title={isEn ? 'Español' : 'English'}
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
        <span className="sr-only">{isEn ? 'English' : 'Español'}</span>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      </button>
    )
  },
)
