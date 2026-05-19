import clsx from 'clsx'
import type { ReactNode } from 'react'

export function Badge({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
