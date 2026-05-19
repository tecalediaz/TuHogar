import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline'

export function buttonClass(variant: Variant = 'primary', extra?: string) {
  return clsx(
    'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50',
    variant === 'primary' &&
      'bg-gold text-carbon shadow-[0_10px_30px_-12px_rgba(212,160,23,0.65)] hover:bg-gold-dark',
    variant === 'secondary' &&
      'bg-chocolate text-ivory hover:brightness-110 focus-visible:outline-chocolate',
    variant === 'ghost' && 'bg-transparent text-carbon hover:bg-sand/80',
    variant === 'outline' &&
      'border border-gold/40 bg-surface text-carbon hover:border-gold hover:bg-sand/50 dark:hover:bg-chocolate/40',
    extra,
  )
}
