import { useState } from 'react'
import type { Property } from '../../types/property'

export function PropertyGallery({ property }: { property: Property }) {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const current = property.images[active] ?? property.images[0]

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full overflow-hidden rounded-3xl text-left ring-1 ring-black/5"
      >
        <div className="aspect-[16/10] w-full">
          <img
            src={current}
            alt=""
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            loading="eager"
            decoding="async"
          />
        </div>
        <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-cream/90 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-carbon shadow">
          Ampliar
        </span>
      </button>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {property.images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setActive(i)}
            className={[
              'relative h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-2 transition',
              i === active ? 'ring-gold' : 'ring-transparent hover:ring-gold/40',
            ].join(' ')}
            aria-label={`Ver imagen ${i + 1}`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-carbon/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Galería ampliada"
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-cream px-3 py-2 text-sm font-semibold text-carbon"
            onClick={() => setOpen(false)}
          >
            Cerrar
          </button>
          <img src={current} alt="" className="max-h-[90vh] max-w-5xl rounded-2xl object-contain shadow-2xl" />
        </div>
      ) : null}
    </div>
  )
}
