import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/cn'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, id, className, ...props },
  ref,
) {
  const inputId = id ?? props.name
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className={cn(
          'min-h-11 border border-joint bg-tile px-4 py-2 text-ink transition placeholder:text-ink-3 focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-ink',
          error && 'border-terracota focus:border-terracota-deep',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-sm font-medium text-terracota-deep">{error}</p> : null}
    </div>
  )
})
