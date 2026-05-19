import clsx from 'clsx'

export function Toast({
  message,
  variant = 'success',
  onClose,
}: {
  message: string
  variant?: 'success' | 'error'
  onClose?: () => void
}) {
  return (
    <div
      role="status"
      className={clsx(
        'fixed inset-x-4 bottom-4 z-[80] max-w-none rounded-2xl px-4 py-3.5 text-sm font-medium shadow-xl ring-1 ring-black/5 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-sm sm:px-5 sm:py-4',
        variant === 'success' && 'bg-chocolate text-cream ring-1 ring-gold/30',
        variant === 'error' && 'bg-red-700 text-white',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <p>{message}</p>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md px-1 text-cream/90 hover:text-cream"
            aria-label="Cerrar"
          >
            ✕
          </button>
        ) : null}
      </div>
    </div>
  )
}
