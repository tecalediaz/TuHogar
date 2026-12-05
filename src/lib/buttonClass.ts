import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'light'

type ButtonClassOptions = {
  size?: 'md' | 'lg'
}

/** Botones rectos, como placas: sin píldoras. */
export function buttonClass(variant: Variant = 'primary', extra?: string, options?: ButtonClassOptions) {
  return cn(
    'inline-flex min-h-11 items-center justify-center gap-2 px-5 text-[0.95rem] font-semibold [font-stretch:104%] transition-[background-color,color,border-color,transform] duration-200 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-ink disabled:pointer-events-none disabled:opacity-50',
    options?.size === 'lg' && 'min-h-13 px-7 text-base',
    variant === 'primary' && 'bg-marca text-on-marca hover:bg-marca-deep',
    variant === 'secondary' && 'bg-ink text-ground hover:bg-ink-2',
    variant === 'outline' && 'border-2 border-ink text-ink hover:bg-ink hover:text-ground',
    variant === 'ghost' && 'text-ink underline-offset-4 hover:underline',
    variant === 'light' && 'bg-on-dark text-grafito hover:bg-white',
    extra,
  )
}

type IconButtonVariant = 'header' | 'mobile'

export function iconButtonClass(variant: IconButtonVariant = 'header') {
  return cn(
    'inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 px-2 transition-colors',
    variant === 'header' && 'text-ink-2 hover:bg-sunk hover:text-ink',
    variant === 'mobile' && 'text-on-dark hover:bg-white/10',
  )
}
