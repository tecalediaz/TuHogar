import { Viewer } from '@photo-sphere-viewer/core'
import '@photo-sphere-viewer/core/index.css'
import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { registerPanoramaTourControl } from '../../lib/panoramaTourControl'

type Panorama360ViewerProps = {
  src: string
  className?: string
  ariaLabel: string
  defaultYaw?: string
}

export function Panorama360Viewer({
  src,
  className,
  ariaLabel,
  defaultYaw = '-30deg',
}: Panorama360ViewerProps) {
  const reduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<Viewer | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (reduced || failed || !containerRef.current) return

    let cancelled = false

    const frame = requestAnimationFrame(() => {
      const container = containerRef.current
      if (cancelled || !container) return

      const viewer = new Viewer({
        container,
        panorama: src,
        navbar: false,
        mousewheel: false,
        mousewheelCtrlKey: true,
        touchmoveTwoFingers: false,
        keyboard: 'always',
        defaultYaw,
        defaultPitch: '4deg',
        minFov: 40,
        maxFov: 90,
        fisheye: false,
        // null oculta el texto; '' cae al default "Loading..." de la librería
        loadingTxt: null as unknown as string,
      })

      viewerRef.current = viewer

      const onReady = () => {
        if (!cancelled) setReady(true)
      }
      const onError = () => {
        if (!cancelled) setFailed(true)
      }

      viewer.addEventListener('ready', onReady)
      viewer.addEventListener('panorama-error', onError)

      registerPanoramaTourControl({
        nudge: async () => {
          try {
            const current = viewer.getPosition()
            await viewer.animate({
              yaw: current.yaw + 0.7,
              pitch: Math.min(0.25, current.pitch + 0.08),
              speed: '12rpm',
            })
          } catch {
            try {
              const current = viewer.getPosition()
              viewer.rotate({
                yaw: current.yaw + 0.55,
                pitch: current.pitch,
              })
            } catch {
              /* ignore */
            }
          }
        },
      })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      registerPanoramaTourControl(null)
      if (viewerRef.current) {
        viewerRef.current.destroy()
        viewerRef.current = null
      }
    }
  }, [defaultYaw, failed, reduced, src])

  if (reduced || failed) {
    return (
      <img
        src={src}
        alt={ariaLabel}
        className={clsx('h-full w-full object-cover object-[center_42%]', className)}
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className={clsx('panorama-viewer h-full w-full', !ready && 'bg-ink', className)}
      role="application"
      aria-label={ariaLabel}
      tabIndex={0}
    />
  )
}
