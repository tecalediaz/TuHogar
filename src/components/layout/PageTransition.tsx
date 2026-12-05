import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

/** Cambio de ruta: vuelve arriba (salvo anclas) y hace un fundido corto del contenido. */
export function PageTransition() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <div key={pathname} className="min-h-[50vh] motion-safe:animate-[rotate-placeholder_0.45s_var(--ease-settle)_both]">
      <Outlet />
    </div>
  )
}
