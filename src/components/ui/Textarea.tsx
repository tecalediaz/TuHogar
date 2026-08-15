import { type TextareaHTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/cn'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, id, className, ...props },
  ref,
) {
  const inputId = id ?? props.name
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-carbon">
        {label}
      </label>
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          'min-h-32 rounded-xl border border-sand bg-surface px-4 py-3 text-carbon shadow-sm transition placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25',
          error && 'border-red-500/80 focus:border-red-500 focus:ring-red-200',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  )
})
