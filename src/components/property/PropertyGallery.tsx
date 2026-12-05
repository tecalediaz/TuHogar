import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { JuliaGalleryAction } from '../../lib/juliaActions'
import type { Property } from '../../types/property'
import { ExpandIcon } from '../ui/icons'
import { PropertyLightbox } from './PropertyLightbox'

const SLIDESHOW_MS = 2500
const SLIDESHOW_MAX_PASSES = 2

/** Galería en paño: foto principal grande + hasta cuatro baldosas. Julia puede manejarla por voz. */
export function PropertyGallery({ property, title }: { property: Property; title: string }) {
  const { t } = useTranslation()
  const { subscribeJuliaAction } = useJuliaVoice()
  const reduced = useReducedMotion()
  const images = property.images
  const count = images.length
  const [active, setActive] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const slideshowRef = useRef(0)

  const stopSlideshow = useCallback(() => {
    if (slideshowRef.current) {
      window.clearInterval(slideshowRef.current)
      slideshowRef.current = 0
    }
  }, [])

  const startSlideshow = useCallback(() => {
    if (count <= 1 || reduced) return
    stopSlideshow()
    let steps = 0
    const maxSteps = count * SLIDESHOW_MAX_PASSES - 1
    slideshowRef.current = window.setInterval(() => {
      steps += 1
      setActive((i) => (i + 1) % count)
      if (steps >= maxSteps) {
        stopSlideshow()
        setLightboxOpen(false)
      }
    }, SLIDESHOW_MS)
  }, [count, reduced, stopSlideshow])

  const handleGalleryAction = useCallback(
    (action: JuliaGalleryAction) => {
      if (action.slug && action.slug !== property.slug) return
      switch (action.op) {
        case 'open':
          stopSlideshow()
          setLightboxOpen(true)
          break
        case 'close':
          stopSlideshow()
          setLightboxOpen(false)
          break
        case 'next':
          stopSlideshow()
          setActive((i) => (i + 1) % count)
          break
        case 'prev':
          stopSlideshow()
          setActive((i) => (i - 1 + count) % count)
          break
        case 'goto':
          stopSlideshow()
          if (typeof action.index === 'number' && action.index >= 0 && action.index < count) setActive(action.index)
          break
        case 'play':
          setLightboxOpen(true)
          startSlideshow()
          break
        case 'stop':
          stopSlideshow()
          break
        default:
          break
      }
    },
    [count, property.slug, startSlideshow, stopSlideshow],
  )

  useEffect(
    () =>
      subscribeJuliaAction((action) => {
        if (action.type === 'gallery') handleGalleryAction(action)
      }),
    [handleGalleryAction, subscribeJuliaAction],
  )

  useEffect(() => () => stopSlideshow(), [stopSlideshow])

  const open = (index: number) => {
    stopSlideshow()
    setActive(index)
    setLightboxOpen(true)
  }

  if (count === 0) return <div className="aspect-[16/10] bg-sunk" aria-hidden />

  const thumbs = images.slice(1, 5)

  return (
    <div className="pano relative lg:h-[min(72vh,640px)] lg:grid-cols-4 lg:grid-rows-2">
      <button
        type="button"
        onClick={() => open(0)}
        className="group relative block aspect-[4/3] overflow-hidden bg-sunk lg:col-span-2 lg:row-span-2 lg:aspect-auto"
        aria-label={t('property.gallery.openLabel', { n: 1, count })}
      >
        <img
          src={images[0]}
          alt={t('property.gallery.imageAlt', { title, n: 1, count })}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-settle)] group-hover:scale-[1.03]"
          fetchPriority="high"
        />
      </button>
      <div className="grid grid-cols-4 gap-[3px] lg:contents">
        {thumbs.map((src, i) => {
          const n = i + 2
          const last = i === thumbs.length - 1 && count > 5
          return (
            <button
              key={src}
              type="button"
              onClick={() => open(n - 1)}
              className={clsx('group relative block aspect-square overflow-hidden bg-sunk lg:aspect-auto')}
              aria-label={t('property.gallery.openLabel', { n, count })}
            >
              <img
                src={src}
                alt={t('property.gallery.imageAlt', { title, n, count })}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-settle)] group-hover:scale-[1.05]"
              />
              {last ? (
                <span className="absolute inset-0 grid place-items-center bg-grafito/70 font-semibold text-on-dark">
                  +{count - 5}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={() => open(active)}
        className="plate absolute bottom-3 right-3 z-10 hidden items-center gap-2 bg-tile px-3 py-2 text-[0.7rem] text-ink shadow-[var(--shadow-lift)] hover:bg-ground sm:inline-flex"
      >
        <ExpandIcon className="h-3.5 w-3.5" />
        {t('property.gallery.all', { count })}
      </button>

      {lightboxOpen ? (
        <PropertyLightbox
          images={images}
          index={active}
          title={title}
          onClose={() => {
            stopSlideshow()
            setLightboxOpen(false)
          }}
          onNavigate={(i) => {
            stopSlideshow()
            setActive(i)
          }}
        />
      ) : null}
    </div>
  )
}
