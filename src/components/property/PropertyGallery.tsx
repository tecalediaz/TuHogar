import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJuliaVoice } from '../../context/JuliaVoiceProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { CARD_RADIUS } from '../../lib/cardClass'
import type { JuliaGalleryAction } from '../../lib/juliaActions'
import type { Property } from '../../types/property'
import { PropertyLightbox } from './PropertyLightbox'

const SLIDESHOW_MS = 2500
const SLIDESHOW_MAX_PASSES = 2

type PropertyGalleryProps = {
  property: Property
  title: string
}

export function PropertyGallery({ property, title }: PropertyGalleryProps) {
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
          if (typeof action.index === 'number' && action.index >= 0 && action.index < count) {
            setActive(action.index)
          }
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

  useEffect(() => {
    return subscribeJuliaAction((action) => {
      if (action.type === 'gallery') handleGalleryAction(action)
    })
  }, [handleGalleryAction, subscribeJuliaAction])

  useEffect(() => () => stopSlideshow(), [stopSlideshow])

  const onManualChange = (index: number) => {
    stopSlideshow()
    setActive(index)
  }

  const onManualOpen = () => {
    stopSlideshow()
    setLightboxOpen(true)
  }

  if (count === 0) {
    return (
      <div
        className={clsx('relative aspect-[16/10] overflow-hidden bg-sand/45 ring-1 ring-edge', CARD_RADIUS)}
        aria-hidden
      />
    )
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onManualOpen}
        className={clsx(
          'group relative block aspect-[16/10] w-full overflow-hidden bg-sand/45 ring-1 ring-edge',
          CARD_RADIUS,
        )}
        aria-label={t('property.gallery.openLabel', { n: active + 1, count })}
      >
        <img
          src={images[active]}
          alt={t('property.gallery.imageAlt', { title, n: active + 1, count })}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="eager"
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs font-semibold text-ivory opacity-0 transition group-hover:opacity-100">
          <ExpandIcon />
          {t('property.gallery.expand')}
        </span>
        {count > 1 ? (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-ivory">
            {t('property.gallery.counter', { n: active + 1, count })}
          </span>
        ) : null}
      </button>

      {count > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t('property.gallery.thumbnailsAria')}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => onManualChange(i)}
              onDoubleClick={onManualOpen}
              className={clsx(
                'relative h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition',
                i === active ? 'ring-gold' : 'ring-edge opacity-70 hover:opacity-100',
              )}
              aria-current={i === active}
              aria-label={t('property.gallery.thumbnailLabel', { n: i + 1 })}
            >
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      ) : null}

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

function ExpandIcon() {
  return (
    <svg aria-hidden className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4M16 21h4a1 1 0 0 0 1-1v-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
