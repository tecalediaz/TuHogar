import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { brand } from '../../config/brand'
import { buttonClass } from '../../lib/buttonClass'
import { TileQuad } from '../tiles/Tile'

export function ClosingCta() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="cta-title" className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="pano mx-auto max-w-[1680px] md:grid-cols-[1fr_auto]">
        <div className="bg-marca p-6 text-on-marca sm:p-10 xl:p-14">
          <h2 id="cta-title" className="display max-w-[16ch] text-[clamp(2.2rem,4.4vw,4.2rem)]">
            {t('home.cta.title')}
          </h2>
          <p className="mt-5 max-w-[52ch] text-[1.05rem] leading-relaxed text-on-marca">{t('home.cta.lead')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contacto" className={buttonClass('secondary', undefined, { size: 'lg' })}>
              {t('home.cta.primary')}
            </Link>
            <a
              href={`tel:${brand.phoneDisplay.replace(/[^\d+]/g, '')}`}
              className={buttonClass('outline', 'border-on-marca text-on-marca hover:bg-on-marca hover:text-marca', { size: 'lg' })}
            >
              {brand.phoneDisplay}
            </a>
          </div>
        </div>
        <TileQuad pattern="petalo" palette="marca" className="hidden w-64 md:grid lg:w-80" />
      </div>
    </section>
  )
}
