import { useTranslation } from 'react-i18next'
import { formatNumber } from '../../lib/format'
import type { Property } from '../../types/property'
import { AreaIcon, BathIcon, BedIcon, CarIcon, DoorIcon, PawIcon } from '../ui/icons'

export function PropertySpecs({ property }: { property: Property }) {
  const { t, i18n } = useTranslation()

  const items = [
    { icon: AreaIcon, label: t('property.specs.sqm'), value: `${formatNumber(property.sqm, i18n.language)} m²` },
    { icon: DoorIcon, label: t('property.specs.rooms'), value: String(property.rooms) },
    { icon: BedIcon, label: t('property.specs.bedrooms'), value: String(property.bedrooms) },
    { icon: BathIcon, label: t('property.specs.bathrooms'), value: String(property.bathrooms) },
    { icon: CarIcon, label: t('property.specs.parking'), value: property.parking ? t('property.specs.yes') : t('property.specs.no') },
    { icon: PawIcon, label: t('property.specs.pets'), value: property.pets ? t('property.specs.petsAllowed') : t('property.specs.no') },
  ]

  return (
    <dl className="pano grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex flex-col gap-3 bg-tile px-4 py-4">
          <Icon className="h-5 w-5 text-ink-3" />
          <div>
            <dt className="plate text-[0.7rem] text-ink-3">{label}</dt>
            <dd className="nums mt-0.5 text-lg font-bold [font-stretch:104%]">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
