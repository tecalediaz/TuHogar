import clsx from 'clsx'

type PropertyCardMediaProps = {
  aspectClass?: string
  roundedClass?: string
}

export function PropertyCardMedia({
  aspectClass = 'aspect-[4/3]',
  roundedClass = '',
}: PropertyCardMediaProps) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden border-edge bg-sand/45',
        aspectClass,
        roundedClass,
      )}
      aria-hidden
    />
  )
}
