import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { brand } from '../../config/brand'
import { zoneRegion, zones } from '../../data/zones'
import { propertySearchHref } from '../../lib/searchParams'
import { Logo } from '../brand/Logo'
import { TileFrieze } from '../tiles/Tile'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useTranslation()
  const caba = zones.filter((z) => zoneRegion[z] === 'CABA')
  const gba = zones.filter((z) => zoneRegion[z] !== 'CABA')

  const linkCls = 'text-on-dark-2 transition-colors hover:text-on-dark'

  return (
    <footer className="bg-grafito text-on-dark">
      <TileFrieze pattern="roseton" palette="grafito-field" count={40} className="!bg-black/40" />
      <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pb-10 pt-16 sm:px-6 md:grid-cols-12 lg:px-10">
        <div className="space-y-5 md:col-span-4">
          <Logo />
          <p className="max-w-xs text-[0.95rem] leading-relaxed text-on-dark-2">{t('footer.pitch')}</p>
          <dl className="space-y-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="sr-only">{t('footer.address')}</dt>
              <dd>{brand.address}</dd>
            </div>
            <div>
              <dt className="sr-only">{t('footer.phone')}</dt>
              <dd>
                <a className={`nums ${linkCls}`} href={`tel:${brand.phoneDisplay.replace(/[^+\d]/g, '')}`}>
                  {brand.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="sr-only">Email</dt>
              <dd>
                <a className={linkCls} href={`mailto:${brand.email}`}>
                  {brand.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="sr-only">{t('footer.hours')}</dt>
              <dd className="text-on-dark-2">{t('brand.hours')}</dd>
            </div>
          </dl>
        </div>

        <nav aria-label={t('footer.navLabel')} className="grid gap-10 sm:grid-cols-3 md:col-span-8">
          <div>
            <h2 className="plate mb-4 text-xs text-marca">{t('footer.explore')}</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li><Link className={linkCls} to="/propiedades">{t('footer.allProperties')}</Link></li>
              <li><Link className={linkCls} to={propertySearchHref({ tipo: 'departamento' })}>{t('nav.apartments')}</Link></li>
              <li><Link className={linkCls} to={propertySearchHref({ tipo: 'ph' })}>{t('nav.ph')}</Link></li>
              <li><Link className={linkCls} to={propertySearchHref({ tipo: 'casa' })}>{t('nav.houses')}</Link></li>
              <li><Link className={linkCls} to="/propiedades?guardados=1">{t('footer.saved')}</Link></li>
              <li><Link className={linkCls} to="/contacto">{t('nav.contact')}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="plate mb-4 text-xs text-marca">CABA</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              {caba.map((z) => (
                <li key={z}>
                  <Link className={linkCls} to={propertySearchHref({ zona: z })}>{z}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="plate mb-4 text-xs text-marca">{t('footer.north')}</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              {gba.map((z) => (
                <li key={z}>
                  <Link className={linkCls} to={propertySearchHref({ zona: z })}>{z}</Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="mx-auto flex max-w-[90rem] flex-col gap-3 border-t border-white/10 px-4 py-6 text-xs text-on-dark-2 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <p>
          © {YEAR} {brand.legalName}. {t('footer.demoNote')}
        </p>
        <p>
          {t('footer.designedBy')}{' '}
          <a href={brand.credits.url} target="_blank" rel="noreferrer" className="font-semibold text-on-dark hover:text-marca">
            {brand.credits.label}
          </a>
        </p>
      </div>
    </footer>
  )
}
