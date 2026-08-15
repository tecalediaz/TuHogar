import clsx from 'clsx'
import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'

type PropertyLightboxProps = {
  images: string[]
  index: number
  title: string
  onClose: () => void
  onNavigate: (index: number) => void
}

export function PropertyLightbox({ images, index, title, onClose, onNavigate }: PropertyLightboxProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const count = images.length

  const goTo = useCallback(
    (next: number) => {
      onNavigate(((next % count) + count) % count)
    },
    [count, onNavigate],
  )

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key === 'ArrowRight') {
        goTo(index + 1)
        return
      }
      if (e.key === 'ArrowLeft') {
        goTo(index - 1)
        return
      }
      if (e.key === 'Tab') {
        const dialog = dialogRef.current
        if (!dialog) return
        const focusable = dialog.querySelectorAll<HTMLElement>('button')
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [goTo, index, onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-ink/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('property.gallery.dialogLabel', { title })}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div ref={dialogRef} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <p className="text-sm font-semibold tabular-nums text-ivory/80">
            {t('property.gallery.counter', { n: index + 1, count })}
          </p>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ivory transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label={t('property.gallery.close')}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 pb-4 sm:px-6">
          {count > 1 ? (
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/50 text-ivory transition hover:bg-ink/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:left-4"
              aria-label={t('property.gallery.prev')}
            >
              <ArrowIcon direction="left" />
            </button>
          ) : null}

          <img
            key={images[index]}
            src={images[index]}
            alt={t('property.gallery.imageAlt', { title, n: index + 1, count })}
            className="max-h-full max-w-full select-none object-contain"
            draggable={false}
          />

          {count > 1 ? (
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/50 text-ivory transition hover:bg-ink/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:right-4"
              aria-label={t('property.gallery.next')}
            >
              <ArrowIcon direction="right" />
            </button>
          ) : null}
        </div>

        {count > 1 ? (
          <div className="flex gap-2 overflow-x-auto px-4 pb-4 sm:px-6" aria-label={t('property.gallery.thumbnailsAria')}>
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => onNavigate(i)}
                className={clsx(
                  'relative h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition',
                  i === index ? 'ring-gold' : 'ring-transparent opacity-60 hover:opacity-100',
                )}
                aria-label={t('property.gallery.thumbnailLabel', { n: i + 1 })}
                aria-current={i === index}
              >
                <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" draggable={false} />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      style={{ transform: direction === 'left' ? 'scaleX(-1)' : undefined }}
    >
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
