import { useCallback, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

type TiltState = {
  rotateX: number
  rotateY: number
  scale: number
}

const RESET_TILT: TiltState = { rotateX: 0, rotateY: 0, scale: 1 }

type PropertyTiltImageProps = {
  src: string
  alt?: string
  className?: string
  imageClassName?: string
  maxTilt?: number
  interactive?: boolean
  children?: ReactNode
}

export function PropertyTiltImage({
  src,
  alt = '',
  className,
  imageClassName,
  maxTilt = 9,
  interactive = true,
  children,
}: PropertyTiltImageProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState<TiltState>(RESET_TILT)

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!interactive || reduced || !rootRef.current) return

      const rect = rootRef.current.getBoundingClientRect()
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5

      setTilt({
        rotateX: -offsetY * maxTilt * 2,
        rotateY: offsetX * maxTilt * 2,
        scale: 1.04,
      })
    },
    [interactive, maxTilt, reduced],
  )

  const handlePointerLeave = useCallback(() => {
    setTilt(RESET_TILT)
  }, [])

  return (
    <div
      ref={rootRef}
      className={cn('relative', className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={reduced ? undefined : { perspective: '900px' }}
    >
      <div
        className="relative h-full w-full overflow-hidden will-change-transform"
        style={
          reduced
            ? undefined
            : {
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
                transition: 'transform 0.14s ease-out',
                transformStyle: 'preserve-3d',
              }
        }
      >
        <img
          src={src}
          alt={alt}
          className={cn('absolute inset-0 h-full w-full object-cover', imageClassName)}
          loading="lazy"
          draggable={false}
        />
        {children}
      </div>
    </div>
  )
}
