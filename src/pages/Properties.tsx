import clsx from 'clsx'
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { PropertyMap } from '../components/map/PropertyMap'
import { PropertyCard } from '../components/property/PropertyCard'
import { Tile } from '../components/tiles/Tile'
import { ChevronDownIcon, CloseIcon, GridIcon, HeartIcon, MapIcon } from '../components/ui/icons'
import { brand } from '../config/brand'
import { filterProperties, properties } from '../data/properties'
import { zoneRegion, zones } from '../data/zones'
import { useFavorites } from '../hooks/useFavorites'
import { buttonClass } from '../lib/buttonClass'
import { formatPriceArs } from '../lib/format'
import { propertyTypeLabelKey } from '../lib/propertyType'
import { parsePropertySearchParams } from '../lib/searchParams'
import { PROPERTY_TYPES } from '../types/property'

type View = 'lista' | 'mapa'

const BUDGETS = [800_000, 1_200_000, 1_800_000, 2_500_000] as const

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  children: ReactNode
}) {
  const id = useId()
  return (
    <div className="relative min-w-0 bg-tile px-4 pb-2 pt-2.5 focus-within:bg-ground">
      <label htmlFor={id} className="plate block text-[0.7rem] text-ink-3">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none bg-transparent pr-6 font-semibold text-ink outline-none"
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 text-ink-3" />
    </div>
  )
}

export default function Properties() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { slugs: savedSlugs } = useFavorites()
  const [view, setView] = useState<View>('lista')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [lastHighlight, setLastHighlight] = useState<string | null>(null)

  // Julia puede pedir resaltar una propiedad puntual vía ?destacar=<slug>
  const destacar = searchParams.get('destacar')
  if (destacar && destacar !== lastHighlight) {
    setLastHighlight(destacar)
    const match = properties.find((p) => p.slug === destacar)
    if (match) {
      setSelectedId(match.id)
      setView('lista')
    }
  }

  const onlySaved = searchParams.get('guardados') === '1'
  const filters = useMemo(() => parsePropertySearchParams(searchParams), [searchParams])
  const list = useMemo(() => {
    const base = onlySaved ? properties.filter((p) => savedSlugs.includes(p.slug)) : properties
    return filterProperties(base, filters)
  }, [filters, onlySaved, savedSlugs])

  useEffect(() => {
    if (!selectedId || view !== 'lista') return
    document.querySelector(`[data-property-id="${selectedId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [selectedId, view])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('destacar')
    setSearchParams(next, { replace: true })
  }

  const chips: { key: string; label: string }[] = []
  if (filters.tipo) chips.push({ key: 'tipo', label: t(propertyTypeLabelKey(filters.tipo, 'full')) })
  if (filters.zona) chips.push({ key: 'zona', label: filters.zona })
  if (filters.ambientes) chips.push({ key: 'ambientes', label: t('properties.roomsOption', { count: Number(filters.ambientes) }) + (filters.ambientes === '4' ? '+' : '') })
  if (filters.precioMax) chips.push({ key: 'precioMax', label: t('home.search.upTo', { amount: formatPriceArs(filters.precioMax, i18n.language) }) })
  if (filters.precioMin) chips.push({ key: 'precioMin', label: t('properties.from', { amount: formatPriceArs(filters.precioMin, i18n.language) }) })
  if (onlySaved) chips.push({ key: 'guardados', label: t('properties.savedOnly') })

  const clearAll = () => setSearchParams(new URLSearchParams(), { replace: true })

  const title = onlySaved
    ? t('properties.savedTitle')
    : filters.zona
      ? t('properties.titleZone', { zone: filters.zona })
      : filters.tipo
        ? t('properties.titleType', { type: t(`home.types.names.${filters.tipo}`) })
        : t('properties.title')

  return (
    <>
      <Helmet>
        <title>{t('properties.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('properties.metaDescription')} />
      </Helmet>

      <div className="px-2 pb-20 sm:px-3">
        <div className="mx-auto max-w-[1680px]">
          <header className="flex flex-col gap-4 px-2 pb-8 pt-8 sm:px-5 md:flex-row md:items-end md:justify-between md:pt-12">
            <div>
              <h1 className="display text-[clamp(2.2rem,4.6vw,4rem)]">{title}</h1>
              <p className="nums mt-3 text-ink-2" aria-live="polite">
                {t('properties.results', { count: list.length })}
              </p>
            </div>
            <div className="inline-flex self-start border-[3px] border-joint bg-joint md:self-auto" role="tablist" aria-label={t('properties.tabAria')}>
              {(['lista', 'mapa'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={clsx(
                    'inline-flex min-h-11 items-center gap-2 px-4 font-semibold transition-colors',
                    view === v ? 'bg-ink text-ground' : 'bg-tile text-ink-2 hover:text-ink',
                  )}
                >
                  {v === 'lista' ? <GridIcon className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}
                  {v === 'lista' ? t('properties.tabList') : t('properties.tabMap')}
                </button>
              ))}
            </div>
          </header>

          <div className="sticky top-16 z-20 -mx-2 bg-ground px-2 pb-3 sm:-mx-3 sm:px-3">
            <div className="pano grid-cols-2 md:grid-cols-[auto_repeat(4,minmax(0,1fr))]">
              <div className="col-span-2 flex flex-wrap gap-[3px] md:col-span-1" role="group" aria-label={t('properties.typeFilterAria')}>
                {(['', ...PROPERTY_TYPES] as const).map((type) => (
                  <button
                    key={type || 'all'}
                    type="button"
                    aria-pressed={(filters.tipo ?? '') === type}
                    onClick={() => setParam('tipo', type)}
                    className={clsx(
                      'min-h-14 flex-1 px-4 font-semibold transition-colors md:flex-none',
                      (filters.tipo ?? '') === type ? 'bg-marca text-on-marca' : 'bg-tile text-ink-2 hover:bg-ground hover:text-ink',
                    )}
                  >
                    {type ? t(propertyTypeLabelKey(type, 'short')) : t('properties.typeAll')}
                  </button>
                ))}
              </div>
              <FilterSelect label={t('home.search.zone')} value={filters.zona ?? ''} onChange={(v) => setParam('zona', v)}>
                <option value="">{t('home.search.anyZone')}</option>
                {(['CABA', 'GBA Norte'] as const).map((region) => (
                  <optgroup key={region} label={region}>
                    {zones.filter((z) => zoneRegion[z] === region).map((z) => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </optgroup>
                ))}
              </FilterSelect>
              <FilterSelect label={t('properties.rooms')} value={filters.ambientes ?? ''} onChange={(v) => setParam('ambientes', v)}>
                <option value="">{t('properties.anyRooms')}</option>
                {['1', '2', '3', '4'].map((n) => (
                  <option key={n} value={n}>
                    {t('properties.roomsOption', { count: Number(n) })}{n === '4' ? '+' : ''}
                  </option>
                ))}
              </FilterSelect>
              <FilterSelect label={t('home.search.budget')} value={filters.precioMax ? String(filters.precioMax) : ''} onChange={(v) => setParam('precioMax', v)}>
                <option value="">{t('home.search.anyBudget')}</option>
                {filters.precioMax && !BUDGETS.includes(filters.precioMax as (typeof BUDGETS)[number]) ? (
                  <option value={filters.precioMax}>{t('home.search.upTo', { amount: formatPriceArs(filters.precioMax, i18n.language) })}</option>
                ) : null}
                {BUDGETS.map((b) => (
                  <option key={b} value={b}>{t('home.search.upTo', { amount: formatPriceArs(b, i18n.language) })}</option>
                ))}
              </FilterSelect>
              <FilterSelect label={t('properties.sort')} value={filters.sort ?? 'recent'} onChange={(v) => setParam('orden', v === 'recent' ? '' : v)}>
                <option value="recent">{t('properties.sortRecent')}</option>
                <option value="price-asc">{t('properties.sortPriceAsc')}</option>
                <option value="price-desc">{t('properties.sortPriceDesc')}</option>
              </FilterSelect>
            </div>

            {chips.length ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setParam(c.key, '')}
                    className="inline-flex items-center gap-2 bg-tile px-3 py-1.5 text-sm font-medium text-ink ring-2 ring-joint hover:ring-ink"
                    aria-label={t('properties.removeFilter', { label: c.label })}
                  >
                    {c.label}
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="px-2 text-sm font-semibold text-marca-ink underline-offset-4 hover:underline">
                  {t('properties.clearAll')}
                </button>
              </div>
            ) : null}
          </div>

          <h2 className="sr-only">{t('properties.results', { count: list.length })}</h2>
          {list.length === 0 ? (
            <div className="mt-6 grid items-center gap-10 border-[3px] border-joint bg-tile p-8 md:grid-cols-[auto_1fr] md:p-12">
              <div className="grid w-40 grid-cols-2 gap-[3px] bg-joint p-[3px]" aria-hidden>
                <Tile pattern="roseton" palette="marca" className="h-full w-full" />
                <Tile pattern="roseton" palette="marca" rotate={90} className="h-full w-full" />
                <Tile pattern="roseton" palette="marca" rotate={270} className="h-full w-full" />
                <span className="aspect-square bg-ground" />
              </div>
              <div>
                <h2 className="text-2xl font-bold [font-stretch:110%]">
                  {onlySaved && savedSlugs.length === 0 ? t('properties.savedEmptyTitle') : t('properties.emptyTitle')}
                </h2>
                <p className="mt-3 max-w-[52ch] text-ink-2">
                  {onlySaved && savedSlugs.length === 0 ? t('properties.savedEmptyBody') : t('properties.emptyBody')}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={clearAll} className={buttonClass('primary')}>
                    {t('properties.clearAll')}
                  </button>
                  <Link to="/contacto" className={buttonClass('outline')}>
                    {t('properties.emptyContact')}
                  </Link>
                </div>
              </div>
            </div>
          ) : view === 'lista' ? (
            <div className="pano mt-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {list.map((p, i) => (
                <PropertyCard key={p.id} property={p} highlight={p.id === selectedId} eager={i < 4} />
              ))}
            </div>
          ) : (
            <div className="pano mt-3 lg:grid-cols-[400px_minmax(0,1fr)]">
              <ul className="scrollbar-none order-2 flex gap-[3px] overflow-x-auto lg:order-1 lg:h-[680px] lg:flex-col lg:overflow-y-auto">
                {list.map((p) => (
                  <li key={p.id} className="w-[78vw] max-w-xs shrink-0 lg:w-auto lg:max-w-none">
                    <PropertyCard property={p} highlight={p.id === selectedId} />
                  </li>
                ))}
              </ul>
              <PropertyMap
                properties={list}
                selectedId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id)
                  document.querySelector(`li [data-property-id="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
                }}
                className="order-1 lg:order-2 lg:h-[680px]"
              />
            </div>
          )}

          {!onlySaved && savedSlugs.length > 0 ? (
            <Link
              to="/propiedades?guardados=1"
              className="mt-6 inline-flex items-center gap-2 px-2 font-semibold text-ink hover:text-marca-ink sm:px-5"
            >
              <HeartIcon className="h-4 w-4" filled />
              {t('properties.seeSaved', { count: savedSlugs.length })}
            </Link>
          ) : null}
        </div>
      </div>
    </>
  )
}
