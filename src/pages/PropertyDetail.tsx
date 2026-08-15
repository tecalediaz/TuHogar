import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PropertyGallery } from '../components/property/PropertyGallery'
import { PropertyMap } from '../components/map/PropertyMap'
import { PropertySpecs } from '../components/property/PropertySpecs'
import { SimilarProperties } from '../components/property/SimilarProperties'
import { buttonClass } from '../lib/buttonClass'
import { brand } from '../config/brand'
import { getPropertyBySlug, getSimilarProperties } from '../data/properties'
import { useLocalizedProperty } from '../hooks/useLocalizedProperty'
import { formatPriceArs } from '../lib/format'
import { propertyTypeLabelKey } from '../lib/propertyType'
import { useReducedMotion } from '../hooks/useReducedMotion'

export default function PropertyDetail() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams()
  const property = slug ? getPropertyBySlug(slug) : undefined
  const localized = useLocalizedProperty(property)
  const priceRef = useRef<HTMLParagraphElement | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = priceRef.current
    if (!el || reduced) return
    gsap.fromTo(
      el,
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.1, ease: 'elastic.out(1, 0.55)' },
    )
  }, [property, reduced])

  if (!property || !localized) {
    return <Navigate to="/propiedades" replace />
  }

  const similar = getSimilarProperties(property, 3)

  return (
    <>
      <Helmet>
        <title>
          {localized.title} · {property.zone} · {brand.name}
        </title>
        <meta name="description" content={localized.description.slice(0, 155)} />
      </Helmet>
      <article className="bg-cream pb-24 pt-4 md:pt-8">
        <div className="mx-auto max-w-7xl space-y-10 px-4 md:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-carbon">
              {t('property.breadcrumbHome')}
            </Link>
            <span aria-hidden>/</span>
            <Link to="/propiedades" className="hover:text-carbon">
              {t('property.breadcrumbProperties')}
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-carbon">{localized.title}</span>
          </nav>

          <header className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t(propertyTypeLabelKey(property.type))}
                </span>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold">
                  {property.zone}
                </span>
              </div>
              <h1 className="font-display text-4xl leading-tight text-carbon md:text-5xl">{localized.title}</h1>
              <p ref={priceRef} className="font-display text-4xl text-gold md:text-5xl">
                {formatPriceArs(property.price, i18n.language)}
                <span className="ml-2 text-base font-sans font-semibold text-muted">{t('property.perMonth')}</span>
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to={`/contacto?propiedad=${encodeURIComponent(property.slug)}`}
                  className={buttonClass('primary', 'px-8 py-3 text-base')}
                >
                  {t('property.inquire')}
                </Link>
                <Link to="/propiedades" className={buttonClass('outline', 'px-8 py-3 text-base')}>
                  {t('property.backToList')}
                </Link>
              </div>
            </div>
            <PropertyGallery property={property} title={localized.title} />
          </header>

          <PropertySpecs property={property} />

          <section className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <div className="space-y-4 rounded-3xl border border-edge bg-surface p-8 shadow-sm">
              <h2 className="font-display text-2xl text-carbon">{t('property.description')}</h2>
              <p className="text-lg leading-relaxed text-muted">{localized.description}</p>
              <div className="flex flex-wrap gap-2 pt-4">
                {localized.amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-carbon ring-1 ring-edge"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="font-display text-2xl text-carbon">{t('property.location')}</h2>
              <PropertyMap properties={[property]} selectedId={property.id} className="h-[320px] lg:h-[420px]" />
            </div>
          </section>

          <SimilarProperties items={similar} />
        </div>
      </article>
    </>
  )
}
