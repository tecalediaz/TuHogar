import gsap from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import { brand } from '../../config/brand'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const KEY = 'raiz_preloader_seen'

export function Preloader() {
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(() => {
    if (typeof sessionStorage === 'undefined') return true
    return !sessionStorage.getItem(KEY)
  })

  useLayoutEffect(() => {
    if (!show) return

    const panel = panelRef.current
    const bar = barRef.current
    if (!panel || !bar) return

    const finish = () => {
      sessionStorage.setItem(KEY, '1')
      setShow(false)
    }

    if (reduced) {
      gsap.set(bar, { scaleX: 1 })
      gsap.to(panel, { autoAlpha: 0, duration: 0.2, onComplete: finish })
      return
    }

    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' })

    const tl = gsap.timeline()
    tl.to(bar, { scaleX: 1, duration: 1.15, ease: 'power2.inOut' })
    tl.to(panel, { autoAlpha: 0, duration: 0.4, ease: 'power2.inOut' }, '-=0.08')
    tl.add(finish)

    return () => {
      tl.kill()
    }
  }, [show, reduced])

  if (!show) return null

  return (
    <div
      ref={panelRef}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-cream px-6"
      aria-busy="true"
      aria-label={brand.name}
    >
      <img
        src={brand.assets.logo}
        alt={brand.name}
        className="h-9 w-auto max-w-[min(100%,240px)] sm:h-10"
      />
      <div
        className="h-1 w-44 max-w-[70vw] overflow-hidden rounded-full bg-sand sm:w-52"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Cargando"
      >
        <div ref={barRef} className="block h-full w-full rounded-full bg-gold" />
      </div>
    </div>
  )
}
