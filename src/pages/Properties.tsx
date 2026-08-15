import gsap from 'gsap'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { PropertyMap } from '../components/map/PropertyMap'
import { PropertyGridItem } from '../components/property/PropertyGridItem'
import { brand } from '../config/brand'
import { filterProperties, properties } from '../data/properties'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { buildDefaultSearchParams, parsePropertySearchParams } from '../lib/searchParams'
import type { PropertyType } from '../types/property'

type ViewTab = 'lista' | 'mapa'

const TYPE_FILTERS: { value: PropertyType | ''; labelKey: string }[] = [
  { value: '', labelKey: 'properties.typeAll' },
  { value: 'casa', labelKey: 'property.typeHouse' },
  { value: 'departamento', labelKey: 'property.typeApartment' },
]

function pillButtonClass(active: boolean) {
  return clsx(
    'rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 sm:py-2.5 sm:text-sm',
    active ? 'bg-gold text-cream' : 'text-muted hover:text-carbon',
  )
}

function toolbarShellClass() {
  return 'inline-flex flex-wrap items-center gap-1 rounded-full border border-edge-strong bg-surface p-1'
}

export default function Properties() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [viewTab, setViewTab] = useState<ViewTab>('lista')
  const emptyRef = useRef<HTMLDivElement | null>(null)
  const [lastHighlightSlug, setLastHighlightSlug] = useState<string | null>(null)

  // Julia puede pedir resaltar una propiedad puntual del listado vía ?destacar=<slug>
  const destacarSlug = searchParams.get('destacar')
  if (destacarSlug && destacarSlug !== lastHighlightSlug) {
    setLastHighlightSlug(destacarSlug)
    const match = properties.find((p) => p.slug === destacarSlug)
    if (match) {
      setSelectedId(match.id)
      if (viewTab !== 'lista') setViewTab('lista')
    }
  }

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
    childSelector: '[data-grid-item]',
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
  const activeTipo = filters.tipo ?? ''

  const setTipoFilter = (tipo: PropertyType | '') => {
    const next = new URLSearchParams(searchParams)
    if (tipo) next.set('tipo', tipo)
    else next.delete('tipo')
    setSearchParams(next, { replace: true })
  }

  return (
    <>
      <Helmet>
        <title>{t('properties.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('properties.metaDescription')} />
      </Helmet>
      <div className="bg-cream pb-20 pt-4 md:pt-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 md:space-y-10 md:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-muted">
              {resultsLabel}
              {viewTab === 'mapa' ? t('properties.onMap') : ''}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div className={toolbarShellClass()} role="tablist" aria-label={t('properties.tabAria')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewTab === 'lista'}
                  className={pillButtonClass(viewTab === 'lista')}
                  onClick={() => setViewTab('lista')}
                >
                  {t('properties.tabList')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewTab === 'mapa'}
                  className={pillButtonClass(viewTab === 'mapa')}
                  onClick={() => setViewTab('mapa')}
                >
                  {t('properties.tabMap')}
                </button>
              </div>

              <div
                className={toolbarShellClass()}
                role="group"
                aria-label={t('properties.typeFilterAria')}
              >
                {TYPE_FILTERS.map(({ value, labelKey }) => (
                  <button
                    key={value || 'all'}
                    type="button"
                    aria-pressed={activeTipo === value}
                    className={pillButtonClass(activeTipo === value)}
                    onClick={() => setTipoFilter(value)}
                  >
                    {t(labelKey)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={viewTab === 'lista' ? 'block space-y-8' : 'hidden'} aria-hidden={viewTab !== 'lista'}>
            {list.length === 0 ? (
              <div
                ref={emptyRef}
                className="rounded-3xl border border-dashed border-gold/40 bg-surface/80 p-12 text-center"
              >
                <p className="font-display text-3xl text-carbon">{t('properties.emptyTitle')}</p>
                <p className="mt-3 text-muted">{t('properties.emptyBody')}</p>
              </div>
            ) : (
              <div
                ref={gridRef}
                className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {list.map((p) => (
                  <PropertyGridItem key={p.id} property={p} highlight={p.id === selectedId} />
                ))}
              </div>
            )}
          </div>

          {viewTab === 'mapa' ? (
            <PropertyMap
              key={`map-${list.map((p) => p.id).join(',')}`}
              properties={list}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id)
                setViewTab('lista')
              }}
            />
          ) : null}
        </div>
      </div>
    </>
  )
}
