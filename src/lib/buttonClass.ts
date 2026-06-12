import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline'

type ButtonClassOptions = {
  square?: boolean
}

export function buttonClass(
  variant: Variant = 'primary',
  extra?: string,
  options?: ButtonClassOptions,
) {
  return clsx(
    'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50',
    options?.square ? 'rounded-none' : 'rounded-full',
    variant === 'primary' && 'bg-gold text-carbon hover:bg-gold-dark',
    variant === 'secondary' &&
      'bg-ink text-ivory hover:brightness-110 focus-visible:outline-ink',
    variant === 'ghost' && 'bg-transparent text-carbon hover:bg-sand/80',
    variant === 'outline' &&
      'border border-gold/40 bg-surface text-carbon hover:border-gold hover:bg-sand/50 dark:hover:bg-chocolate/40',
    extra,
  )
}
