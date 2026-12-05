import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { formatShortDate } from '../../lib/format'

export function AvailabilityTag({ availableFrom, className }: { availableFrom: string | null; className?: string }) {
  const { t, i18n } = useTranslation()
  const now = availableFrom === null || new Date(availableFrom) <= new Date()
  return (
    <span
      className={clsx(
        'plate inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[0.7rem]',
        now ? 'bg-salvia text-white dark:text-grafito' : 'bg-grafito text-on-dark',
        className,
      )}
    >
      <span aria-hidden className={clsx('h-1.5 w-1.5', now ? 'bg-current' : 'bg-marca')} />
      {now ? t('property.availableNow') : t('property.availableFrom', { date: formatShortDate(availableFrom!, i18n.language) })}
    </span>
  )
}
