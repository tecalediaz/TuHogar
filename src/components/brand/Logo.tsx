import clsx from 'clsx'
import { brand } from '../../config/brand'

/** Logo original de Hougar (PNG dorado), sin cambios. */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={brand.assets.logo}
      alt={brand.name}
      width={300}
      height={93}
      className={clsx('block h-8 w-auto sm:h-9', className)}
    />
  )
}
