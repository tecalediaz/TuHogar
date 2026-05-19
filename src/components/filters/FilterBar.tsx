import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { brand } from '../../config/brand'
import { zones } from '../../data/zones'
import type { PropertySort } from '../../data/properties'
import { buildDefaultSearchParams } from '../../lib/searchParams'

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-xl border border-sand bg-cream px-3 py-2 text-sm text-carbon focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 sm:text-base'

const labelClass = 'flex min-w-0 flex-col gap-1.5 text-sm font-medium text-carbon sm:gap-2'

export function FilterBar() {
  const { t, i18n } = useTranslation()
  const numLocale = i18n.language.startsWith('en') ? 'en-US' : 'es-AR'
  const [sp, setSp] = useSearchParams()

  const tipo = sp.get('tipo') ?? ''
  const zona = sp.get('zona') ?? ''
  const precioMin = Number(sp.get('precioMin')) || brand.priceRange.min
  const precioMax = Number(sp.get('precioMax')) || brand.priceRange.max
  const ambientes = sp.get('ambientes') ?? ''
  const orden = (sp.get('orden') ?? 'recent') as PropertySort

  const patch = useCallback(
    (next: Record<string, string | undefined>) => {
      setSp((prev) => {
        const n = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(next)) {
          if (v === undefined || v === '') n.delete(k)
          else n.set(k, v)
        }
        return n
      })
    },
    [setSp],
  )

  const zoneOptions = useMemo(() => zones.slice().sort((a, b) => a.localeCompare(b)), [])

  return (
    <div className="space-y-4 rounded-3xl border border-black/5 bg-surface p-4 shadow-sm sm:space-y-5 sm:p-6 md:space-y-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:items-end sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('filters.label')}</p>
          <h1 className="font-display text-2xl leading-tight text-carbon sm:text-3xl md:text-4xl">
            {t('filters.title')}
          </h1>
        </div>
        <button
          type="button"
          className="shrink-0 text-sm font-semibold text-muted underline-offset-4 hover:text-carbon hover:underline"
          onClick={() => {
            setSp(buildDefaultSearchParams())
          }}
        >
          {t('filters.clear')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-5 xl:grid-cols-4">
        <label className={labelClass}>
          {t('filters.type')}
          <select
            className={fieldClass}
            value={tipo}
            onChange={(e) => patch({ tipo: e.target.value || undefined })}
          >
            <option value="">{t('filters.all')}</option>
            <option value="departamento">{t('filters.typeApartment')}</option>
            <option value="casa">{t('filters.typeHouse')}</option>
          </select>
        </label>

        <label className={`${labelClass} xl:order-3`}>
          {t('filters.rooms')}
          <select
            className={fieldClass}
            value={ambientes}
            onChange={(e) => patch({ ambientes: e.target.value || undefined })}
          >
            <option value="">{t('filters.all')}</option>
            <option value="1">{t('filters.roomsStudio')}</option>
            <option value="2">{t('filters.roomsN', { n: 2 })}</option>
            <option value="3">{t('filters.roomsN', { n: 3 })}</option>
            <option value="4">{t('filters.rooms4plus')}</option>
          </select>
        </label>

        <label className={`${labelClass} xl:order-2`}>
          {t('filters.zone')}
          <select
            className={fieldClass}
            value={zona}
            onChange={(e) => patch({ zona: e.target.value || undefined })}
          >
            <option value="">{t('filters.allZones')}</option>
            {zoneOptions.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </label>

        <label className={`${labelClass} xl:order-4`}>
          {t('filters.sort')}
          <select
            className={fieldClass}
            value={orden}
            onChange={(e) => patch({ orden: e.target.value })}
          >
            <option value="recent">{t('filters.sortRecent')}</option>
            <option value="price-asc">{t('filters.sortPriceAsc')}</option>
            <option value="price-desc">{t('filters.sortPriceDesc')}</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-5">
        <label className={labelClass}>
          <span className="leading-snug">
            {t('filters.priceMin')}
            <span className="block text-xs font-normal text-muted sm:inline sm:ml-1">{t('filters.priceUnit')}</span>
          </span>
          <input
            type="range"
            min={brand.priceRange.min}
            max={brand.priceRange.max}
            step={50_000}
            value={precioMin}
            onChange={(e) => {
              const v = Number(e.target.value)
              const max = Math.max(v, precioMax)
              patch({ precioMin: String(v), precioMax: String(max) })
            }}
            className="mt-1 w-full accent-gold"
          />
          <span className="text-xs tabular-nums text-muted">${precioMin.toLocaleString(numLocale)}</span>
        </label>
        <label className={labelClass}>
          <span className="leading-snug">
            {t('filters.priceMax')}
            <span className="block text-xs font-normal text-muted sm:inline sm:ml-1">{t('filters.priceUnit')}</span>
          </span>
          <input
            type="range"
            min={brand.priceRange.min}
            max={brand.priceRange.max}
            step={50_000}
            value={precioMax}
            onChange={(e) => {
              const v = Number(e.target.value)
              const min = Math.min(v, precioMin)
              patch({ precioMax: String(v), precioMin: String(min) })
            }}
            className="mt-1 w-full accent-gold"
          />
          <span className="text-xs tabular-nums text-muted">${precioMax.toLocaleString(numLocale)}</span>
        </label>
      </div>

      <p className="text-xs leading-relaxed text-muted">{t('filters.urlNote')}</p>
    </div>
  )
}
