import { useEffect, useRef } from 'react'
import type { ReactElement } from 'react'

/** Micro-interacción sutil en desktop (pointer:fine). */
export function Magnetic({ children }: { children: ReactElement }) {
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const mq = window.matchMedia('(pointer: fine)')
    if (!mq.matches) return

    const child = el.firstElementChild as HTMLElement | null
    if (!child) return

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      const mx = Math.max(Math.min(x / 10, 12), -12)
      const my = Math.max(Math.min(y / 10, 12), -12)
      child.style.transform = `translate3d(${mx}px, ${my}px, 0)`
    }
    const onLeave = () => {
      child.style.transform = 'translate3d(0,0,0)'
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div ref={wrap} className="inline-flex">
      {children}
    </div>
  )
}
