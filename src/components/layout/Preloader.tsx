import gsap from 'gsap'
import { useLayoutEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { brand } from '../../config/brand'

const KEY = 'raiz_preloader_seen'

export function Preloader() {
  const { t } = useTranslation()
  const [show, setShow] = useState(() => {
    if (typeof sessionStorage === 'undefined') return true
    return !sessionStorage.getItem(KEY)
  })

  useLayoutEffect(() => {
    if (!show) return
    const tl = gsap.timeline({ onComplete: () => setShow(false) })
    tl.fromTo('.raiz-preload-mark', { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' })
    tl.to('.raiz-preload-mark', { y: -6, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1 })
    tl.to('.raiz-preload-panel', { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut' }, '+=0.05')
    tl.add(() => {
      sessionStorage.setItem(KEY, '1')
    })
    return () => {
      tl.kill()
    }
  }, [show])

  if (!show) return null

  return (
    <div
      className="raiz-preload-panel fixed inset-0 z-[200] flex items-center justify-center bg-cream"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="raiz-preload-mark flex flex-col items-center gap-5">
        <img
          src={brand.assets.favicon}
          alt=""
          className="h-16 w-16 rounded-2xl shadow-[0_20px_60px_-30px_rgba(212,160,23,0.85)]"
        />
        <img src={brand.assets.logo} alt={brand.name} className="h-9 w-auto max-w-[min(100%,280px)]" />
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted">{t('preloader.loading')}</p>
      </div>
    </div>
  )
}
