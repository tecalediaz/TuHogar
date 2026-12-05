import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { cn } from '../../lib/cn'
import { monthlyTotal } from '../../data/properties'
import { formatPriceShort } from '../../lib/format'
import type { Property } from '../../types/property'

import 'leaflet/dist/leaflet.css'

/** Pin con el precio, como la placa de una ficha. */
function buildIcon(label: string, active: boolean) {
  return L.divIcon({
    className: cn('hougar-marker', active && 'hougar-marker--active'),
    html: '<div class="hougar-marker__pin">' + label + '</div>',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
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
    map.fitBounds(bounds, { padding: [56, 56], maxZoom: 13 })
  }, [map, points])

  return null
}

function InvalidateOnResize() {
  const map = useMap()
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map])
  return null
}

export function PropertyMap({
  properties,
  selectedId,
  onSelect,
  className,
  zoom = 12,
}: {
  properties: Property[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
  zoom?: number
}) {
  const { i18n } = useTranslation()
  const points = useMemo(() => properties.map((p) => p.coords as [number, number]), [properties])
  const center = points[0] ?? [-34.6037, -58.3816]

  const markers = useMemo(
    () =>
      properties.map((p) => {
        const label = formatPriceShort(monthlyTotal(p), i18n.language)
        return (
          <Marker
            key={p.id}
            position={p.coords}
            icon={buildIcon(label, p.id === selectedId)}
            zIndexOffset={p.id === selectedId ? 1000 : 0}
            title={p.zone + ' · ' + label}
            eventHandlers={{ click: () => onSelect?.(p.id) }}
          />
        )
      }),
    [properties, onSelect, selectedId, i18n.language],
  )

  return (
    <div className={cn('map-tiles h-[min(68vh,360px)] overflow-hidden bg-sunk sm:h-[460px] lg:h-[620px]', className)}>
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom={false}>
        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <InvalidateOnResize />
        {points.length > 1 ? <FitBounds points={points} /> : null}
        {markers}
      </MapContainer>
    </div>
  )
}
