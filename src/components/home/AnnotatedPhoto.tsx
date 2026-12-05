import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PhotoNote } from '../../types/property'

type Placed = PhotoNote & { left: number; top: number; visible: boolean }

/**
 * Foto con anotaciones de catálogo. Las notas vienen en fracciones de la imagen original;
 * acá se recalculan para el recorte de object-cover, así quedan sobre lo que señalan.
 */
export function AnnotatedPhoto({
  src,
  alt,
  notes = [],
  className,
  eager,
}: {
  src: string
  alt: string
  notes?: PhotoNote[]
  className?: string
  eager?: boolean
}) {
  const { i18n } = useTranslation()
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [placed, setPlaced] = useState<Placed[]>([])

  useEffect(() => {
    const wrap = wrapRef.current
    const img = imgRef.current
    if (!wrap || !img || notes.length === 0) return

    const place = () => {
      const W = wrap.clientWidth
      const H = wrap.clientHeight
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      if (!W || !H || !iw || !ih) return
      const scale = Math.max(W / iw, H / ih)
      const dw = iw * scale
      const dh = ih * scale
      const ox = (W - dw) / 2
      const oy = (H - dh) / 2
      setPlaced(
        notes.map((n) => {
          const left = ox + n.x * dw
          const top = oy + n.y * dh
          return { ...n, left, top, visible: left > 24 && left < W - 24 && top > 24 && top < H - 40 }
        }),
      )
    }

    if (img.complete) place()
    img.addEventListener('load', place)
    const ro = new ResizeObserver(place)
    ro.observe(wrap)
    return () => {
      img.removeEventListener('load', place)
      ro.disconnect()
    }
  }, [notes])

  const en = i18n.language.startsWith('en')

  return (
    <div ref={wrapRef} className={clsx('relative overflow-hidden bg-sunk', className)}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {placed
        .filter((n) => n.visible)
        .map((n, i) => (
          <span
            key={n.es}
            className="pointer-events-none absolute flex items-center gap-2 motion-safe:animate-[rotate-placeholder_0.6s_var(--ease-settle)_both]"
            style={{ left: n.left, top: n.top, animationDelay: `${0.5 + i * 0.15}s` }}
            aria-hidden
          >
            <span className="relative -ml-[5px] -mt-[5px] block h-[10px] w-[10px] border-2 border-white bg-marca shadow-[0_0_0_1px_rgb(0_0_0/0.25)]" />
            <span className="plate bg-tile/95 px-2 py-1 text-[0.7rem] text-ink shadow-[0_6px_16px_-8px_rgb(0_0_0/0.5)]">
              {en ? n.en : n.es}
            </span>
          </span>
        ))}
    </div>
  )
}
