import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export function PageTransition() {
  const ref = useRef<HTMLDivElement | null>(null)
  const loc = useLocation()
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      gsap.set(el, { autoAlpha: 1, y: 0 })
      return
    }
    gsap.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' })
  }, [loc.pathname, reduced])

  return (
    <div ref={ref} className="min-h-[50vh]">
      <Outlet />
    </div>
  )
}
