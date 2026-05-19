import clsx from 'clsx'
import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'

type Variant = 'header' | 'mobile'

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
          'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-lg leading-none transition',
          variant === 'mobile'
            ? 'border border-white/20 bg-white/10 text-cream hover:border-white/35 hover:bg-white/15'
            : 'border border-edge-strong bg-cream/90 text-carbon hover:bg-sand dark:bg-carbon/90 dark:text-cream dark:hover:bg-chocolate/80',
        )}
      >
        <span className="sr-only">{isEn ? 'English' : 'Español'}</span>
        <span aria-hidden className="translate-y-px select-none">
          文
        </span>
      </button>
    )
  },
)
