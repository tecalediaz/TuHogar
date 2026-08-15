import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { cn } from '../../lib/cn'
import type { Property } from '../../types/property'

import 'leaflet/dist/leaflet.css'

function buildIcon(active: boolean) {
  return L.divIcon({
    className: 'raiz-marker',
    html: `<div style="
      width:28px;height:28px;border-radius:9999px;
      background:var(${active ? '--color-gold-dark' : '--color-gold'});
      border:3px solid var(--color-ivory);
      box-shadow:0 10px 25px rgba(60,47,47,.35);
      transform:translate(-2px,-2px);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  })
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()

  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) {
      map.setView(points[0], 14)
      return
    }
    const bounds = L.latLngBounds(points.map(([lat, lng]) => L.latLng(lat, lng)))
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 })
  }, [map, points])

  return null
}

function InvalidateOnResize() {
  const map = useMap()
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      map.invalidateSize()
    })
    const el = map.getContainer()
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])
  return null
}

function InvalidateWhenShown({ shown }: { shown: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!shown) return
    const invalidate = () => map.invalidateSize({ animate: false })
    const id = window.requestAnimationFrame(() => {
      invalidate()
      window.setTimeout(invalidate, 50)
      window.setTimeout(invalidate, 200)
    })
    return () => window.cancelAnimationFrame(id)
  }, [map, shown])
  return null
}

export function PropertyMap({
  properties,
  selectedId,
  onSelect,
  className,
  shown = true,
}: {
  properties: Property[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
  /** Pasar false cuando el mapa está en una pestaña oculta */
  shown?: boolean
}) {
  const points = useMemo(() => properties.map((p) => p.coords as [number, number]), [properties])
  const center = points[0] ?? [-34.6037, -58.3816]

  const markers = useMemo(() => {
    return properties.map((p) => (
      <Marker
        key={p.id}
        position={p.coords}
        icon={buildIcon(p.id === selectedId)}
        eventHandlers={{
          click: () => onSelect?.(p.id),
        }}
      />
    ))
  }, [properties, onSelect, selectedId])

  const shellClass = cn(
    'leaflet-warm-tiles h-[min(68vh,320px)] overflow-hidden rounded-3xl ring-1 ring-edge sm:h-[420px] lg:h-[560px]',
    className,
  )

  return (
    <div className={shellClass}>
      <MapContainer center={center} zoom={12} className="h-full w-full" scrollWheelZoom>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <InvalidateOnResize />
        <InvalidateWhenShown shown={shown} />
        {points.length ? <FitBounds points={points} /> : null}
        {markers}
      </MapContainer>
    </div>
  )
}
