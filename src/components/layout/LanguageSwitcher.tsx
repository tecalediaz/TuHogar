import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { iconButtonClass } from '../../lib/buttonClass'

export function LanguageSwitcher({ variant = 'header' }: { variant?: 'header' | 'mobile' }) {
  const { i18n, t } = useTranslation()
  const isEn = i18n.language.startsWith('en')

  return (
    <button
      type="button"
      onClick={() => void i18n.changeLanguage(isEn ? 'es' : 'en')}
      aria-label={t('lang.switch')}
      title={isEn ? 'Cambiar a español' : 'Switch to English'}
      className={clsx(iconButtonClass(variant), 'plate text-[0.72rem]')}
    >
      <span className={clsx(!isEn ? 'underline decoration-2 underline-offset-4' : 'text-ink-3')}>ES</span>
      <span aria-hidden className="opacity-40">
        /
      </span>
      <span className={clsx(isEn ? 'underline decoration-2 underline-offset-4' : 'text-ink-3')}>EN</span>
    </button>
  )
}
