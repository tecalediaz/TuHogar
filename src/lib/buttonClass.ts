import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline'

type ButtonClassOptions = {
  square?: boolean
}

export function buttonClass(
  variant: Variant = 'primary',
  extra?: string,
  options?: ButtonClassOptions,
) {
  return cn(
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

type IconButtonVariant = 'header' | 'cell' | 'mobile'

/**
 * Botones de icono circular del header (idioma, tema). Se comparte para que
 * ambos controles se mantengan visualmente idénticos entre sí.
 */
export function iconButtonClass(variant: IconButtonVariant = 'header') {
  return cn(
    'inline-flex shrink-0 items-center justify-center transition',
    variant === 'cell' && 'h-full w-full text-carbon hover:bg-sand dark:text-carbon dark:hover:bg-white/5',
    variant === 'header' &&
      'h-10 w-10 rounded-full border border-edge-strong bg-cream/90 text-carbon hover:bg-sand dark:bg-white/10 dark:text-ivory dark:hover:bg-white/15',
    variant === 'mobile' && 'h-full w-full text-ivory hover:bg-white/10',
  )
}
