import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { PropertyMap } from '../components/map/PropertyMap'
import { AvailabilityTag } from '../components/property/AvailabilityTag'
import { PropertyGallery } from '../components/property/PropertyGallery'
import { PropertySpecs } from '../components/property/PropertySpecs'
import { SimilarProperties } from '../components/property/SimilarProperties'
import { Tile } from '../components/tiles/Tile'
import { CalendarIcon, CheckIcon, HeartIcon, PhoneIcon, ShareIcon } from '../components/ui/icons'
import { brand } from '../config/brand'
import { getPropertyBySlug, getSimilarProperties, monthlyTotal } from '../data/properties'
import { zoneRegion, type Zone } from '../data/zones'
import { useFavorites } from '../hooks/useFavorites'
import { useLocalizedProperty } from '../hooks/useLocalizedProperty'
import { buttonClass } from '../lib/buttonClass'
import { formatPriceArs } from '../lib/format'
import { propertyTypeLabelKey } from '../lib/propertyType'
import { propertySearchHref } from '../lib/searchParams'
import { catalogNumber, zoneTile } from '../lib/zoneTiles'
import NotFound from './NotFound'

export default function PropertyDetail() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams()
  const property = slug ? getPropertyBySlug(slug) : undefined
  const localized = useLocalizedProperty(property)
  const { has, toggle } = useFavorites()
  const [shared, setShared] = useState(false)

  if (!property || !localized) return <NotFound />

  const lang = i18n.language
  const saved = has(property.slug)
  const similar = getSimilarProperties(property, 3)
  const tile = zoneTile(property.zone)
  const contactHref = `/contacto?propiedad=${encodeURIComponent(property.slug)}`

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: localized.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        setShared(true)
        window.setTimeout(() => setShared(false), 2400)
      }
    } catch {
      /* el usuario canceló */
    }
  }

  const costs = [
    { label: t('property.cost.rent'), value: property.price },
    { label: t('property.cost.expenses'), value: property.expenses },
  ]

  return (
    <>
      <Helmet>
        <title>
          {localized.title} · {property.zone} · {brand.name}
        </title>
        <meta name="description" content={localized.description.slice(0, 155)} />
        <meta property="og:title" content={`${localized.title} · ${property.zone}`} />
        <meta property="og:image" content={property.images[0]} />
      </Helmet>

      <article className="px-2 pb-20 pt-4 sm:px-3 md:pt-6">
        <div className="mx-auto max-w-[1680px] space-y-8">
          <nav aria-label={t('property.breadcrumbAria')} className="plate flex flex-wrap items-center gap-2 px-2 text-[0.72rem] text-ink-2 sm:px-5">
            <Link to="/" className="hover:text-ink">{t('property.breadcrumbHome')}</Link>
            <span aria-hidden>/</span>
            <Link to="/propiedades" className="hover:text-ink">{t('property.breadcrumbProperties')}</Link>
            <span aria-hidden>/</span>
            <Link to={propertySearchHref({ zona: property.zone })} className="hover:text-ink">{property.zone}</Link>
            <span aria-hidden>/</span>
            <span className="text-ink">N.º {catalogNumber(property.ref)}</span>
          </nav>

          <PropertyGallery property={property} title={localized.title} />

          <div className="grid gap-10 px-2 sm:px-5 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-16">
            <div className="space-y-12">
              <header className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="block h-9 w-9 overflow-hidden" aria-hidden>
                    <Tile pattern={tile.pattern} palette={tile.palette} className="h-full w-full" />
                  </span>
                  <p className="plate text-[0.74rem] text-ink-2">
                    N.º {catalogNumber(property.ref)} · {t(propertyTypeLabelKey(property.type, 'full'))} · {property.zone},{' '}
                    {zoneRegion[property.zone as Zone] ?? ''}
                  </p>
                  <AvailabilityTag availableFrom={property.availableFrom} />
                </div>
                <h1 className="display max-w-[22ch] text-[clamp(2.1rem,4vw,3.6rem)]">{localized.title}</h1>
              </header>

              <PropertySpecs property={property} />

              <section aria-labelledby="desc-title" className="space-y-5">
                <h2 id="desc-title" className="text-2xl font-bold [font-stretch:110%]">{t('property.description')}</h2>
                <p className="max-w-[62ch] text-[1.08rem] leading-[1.7] text-ink-2">{localized.description}</p>
              </section>

              <section aria-labelledby="amen-title" className="space-y-5">
                <h2 id="amen-title" className="text-2xl font-bold [font-stretch:110%]">{t('property.amenities')}</h2>
                <ul className="pano grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                  {localized.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-3 bg-tile px-4 py-3.5">
                      <CheckIcon className="h-4 w-4 shrink-0 text-marca-ink" />
                      {a}
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="loc-title" className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 id="loc-title" className="text-2xl font-bold [font-stretch:110%]">{t('property.location')}</h2>
                  <p className="text-sm text-ink-3">{t('property.locationNote')}</p>
                </div>
                <div className="border-[3px] border-joint">
                  <PropertyMap properties={[property]} selectedId={property.id} zoom={14} className="h-[320px] sm:h-[400px] lg:h-[440px]" />
                </div>
              </section>
            </div>

            <aside className="lg:sticky lg:top-20 lg:self-start" aria-label={t('property.cost.aria')}>
              <div className="pano">
                <div className="bg-tile p-6">
                  <p className="plate text-[0.7rem] text-ink-3">{t('property.cost.title')}</p>
                  <dl className="nums mt-4 space-y-3">
                    {costs.map((c) => (
                      <div key={c.label} className="flex items-baseline justify-between gap-4">
                        <dt className="text-ink-2">{c.label}</dt>
                        <dd className="font-semibold">{c.value ? formatPriceArs(c.value, lang) : t('property.noExpenses')}</dd>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between gap-4 border-t-[3px] border-ground pt-3">
                      <dt className="font-semibold">{t('property.cost.total')}</dt>
                      <dd className="text-[1.9rem] font-bold leading-none tracking-tight [font-stretch:96%]">
                        {formatPriceArs(monthlyTotal(property), lang)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm leading-relaxed text-ink-3">{t('property.cost.note')}</p>
                </div>
                <div className="grid gap-[3px] bg-joint">
                  <Link to={contactHref} className={buttonClass('primary', 'min-h-14 w-full text-base')}>
                    <CalendarIcon className="h-5 w-5" />
                    {t('property.scheduleVisit')}
                  </Link>
                  <div className="grid grid-cols-2 gap-[3px]">
                    <button
                      type="button"
                      onClick={() => toggle(property.slug)}
                      aria-pressed={saved}
                      className="inline-flex min-h-12 items-center justify-center gap-2 bg-tile font-semibold transition-colors hover:bg-ground aria-pressed:text-marca-ink"
                    >
                      <HeartIcon className="h-[18px] w-[18px]" filled={saved} />
                      {saved ? t('property.saved') : t('property.saveShort')}
                    </button>
                    <button
                      type="button"
                      onClick={share}
                      className="inline-flex min-h-12 items-center justify-center gap-2 bg-tile font-semibold transition-colors hover:bg-ground"
                    >
                      <ShareIcon className="h-[18px] w-[18px]" />
                      {shared ? t('property.linkCopied') : t('property.share')}
                    </button>
                  </div>
                </div>
                <a
                  href={`tel:${brand.phoneDisplay.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-3 bg-grafito px-6 py-4 text-on-dark hover:bg-grafito-2"
                >
                  <PhoneIcon className="h-5 w-5 text-marca" />
                  <span>
                    <span className="plate block text-[0.7rem] text-on-dark-2">{t('property.callUs')}</span>
                    <span className="nums font-semibold">{brand.phoneDisplay}</span>
                  </span>
                </a>
              </div>
            </aside>
          </div>

          <div className="px-2 pt-10 sm:px-0">
            <SimilarProperties items={similar} />
          </div>
        </div>
      </article>
    </>
  )
}
