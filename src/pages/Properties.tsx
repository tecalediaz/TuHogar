import gsap from 'gsap'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { FilterBar } from '../components/filters/FilterBar'
import { PropertyMap } from '../components/map/PropertyMap'
import { PropertyCard } from '../components/property/PropertyCard'
import { brand } from '../config/brand'
import { filterProperties, properties } from '../data/properties'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { buildDefaultSearchParams, parsePropertySearchParams } from '../lib/searchParams'

type ViewTab = 'lista' | 'mapa'

function tabButtonClass(active: boolean) {
  return clsx(
    'rounded-full px-4 py-2 text-xs font-semibold transition sm:px-5 sm:py-2.5 sm:text-sm',
    active ? 'bg-gold text-cream shadow-sm' : 'text-muted hover:text-carbon',
  )
}

export default function Properties() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [viewTab, setViewTab] = useState<ViewTab>('lista')
  const emptyRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if ([...searchParams.keys()].length === 0) {
      setSearchParams(buildDefaultSearchParams(), { replace: true })
    }
  }, [searchParams, setSearchParams])

  const filters = useMemo(() => {
    const f = parsePropertySearchParams(searchParams)
    const min = f.precioMin
    let max = f.precioMax
    if (min != null && max != null && min > max) {
      max = min
    }
    return { ...f, precioMin: min, precioMax: max }
  }, [searchParams])

  const list = useMemo(() => filterProperties(properties, filters), [filters])

  const gridRef = useGsapReveal<HTMLDivElement>({
    y: 40,
    stagger: 0.06,
    childSelector: '[data-list-card]',
  })

  useLayoutEffect(() => {
    const el = emptyRef.current
    if (!el || list.length) return
    gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
  }, [list.length])

  useEffect(() => {
    if (!selectedId || viewTab !== 'lista') return
    document.querySelector(`[data-property-id="${selectedId}"]`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    })
  }, [selectedId, viewTab])

  const resultsLabel = t('properties.results', { count: list.length })

  return (
    <>
      <Helmet>
        <title>{t('properties.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('properties.metaDescription')} />
      </Helmet>
      <div className="bg-cream pb-20 pt-4 md:pt-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 md:space-y-10 md:px-8">
          <FilterBar />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted">
              {resultsLabel}
              {viewTab === 'mapa' ? t('properties.onMap') : ''}
            </p>
            <div
              className="inline-flex rounded-full border border-edge-strong bg-surface p-1"
              role="tablist"
              aria-label={t('properties.tabAria')}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === 'lista'}
                className={tabButtonClass(viewTab === 'lista')}
                onClick={() => setViewTab('lista')}
              >
                {t('properties.tabList')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === 'mapa'}
                className={tabButtonClass(viewTab === 'mapa')}
                onClick={() => setViewTab('mapa')}
              >
                {t('properties.tabMap')}
              </button>
            </div>
          </div>

          <div className={viewTab === 'lista' ? 'block space-y-8' : 'hidden'} aria-hidden={viewTab !== 'lista'}>
            {list.length === 0 ? (
              <div
                ref={emptyRef}
                className="rounded-3xl border border-dashed border-gold/40 bg-surface/80 p-12 text-center shadow-inner"
              >
                <p className="font-display text-3xl text-carbon">{t('properties.emptyTitle')}</p>
                <p className="mt-3 text-muted">{t('properties.emptyBody')}</p>
              </div>
            ) : (
              <div ref={gridRef} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <div key={p.id} data-list-card>
                    <PropertyCard property={p} highlight={p.id === selectedId} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={viewTab === 'mapa' ? 'block' : 'hidden'} aria-hidden={viewTab !== 'mapa'}>
            <PropertyMap
              properties={list}
              selectedId={selectedId}
              shown={viewTab === 'mapa'}
              className="min-h-[min(68vh,320px)] sm:min-h-[420px] lg:min-h-[560px]"
              onSelect={(id) => {
                setSelectedId(id)
                setViewTab('lista')
              }}
            />
          </div>
        </div>
      </div>
    </>
  )
}
