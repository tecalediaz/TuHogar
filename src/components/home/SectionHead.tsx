import clsx from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '../ui/icons'

export function SectionHead({
  id,
  title,
  lead,
  link,
  className,
  tone = 'light',
}: {
  id: string
  title: ReactNode
  lead?: ReactNode
  link?: { to: string; label: string }
  className?: string
  tone?: 'light' | 'dark'
}) {
  return (
    <div className={clsx('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-2xl">
        <h2 id={id} className="display text-[clamp(2rem,3.6vw,3.4rem)]">
          {title}
        </h2>
        {lead ? (
          <p className={clsx('mt-4 max-w-[58ch] text-[1.05rem] leading-relaxed', tone === 'dark' ? 'text-on-dark-2' : 'text-ink-2')}>
            {lead}
          </p>
        ) : null}
      </div>
      {link ? (
        <Link
          to={link.to}
          className={clsx(
            'group inline-flex shrink-0 items-center gap-2 self-start border-b-2 pb-1 font-semibold md:self-auto',
            tone === 'dark' ? 'border-on-dark text-on-dark' : 'border-ink text-ink hover:border-marca hover:text-marca-ink',
          )}
        >
          {link.label}
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  )
}
