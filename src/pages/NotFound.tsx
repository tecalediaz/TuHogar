import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Tile } from '../components/tiles/Tile'
import { brand } from '../config/brand'
import { buttonClass } from '../lib/buttonClass'

/** Un paño al que le falta una baldosa. */
export default function NotFound() {
  const { t } = useTranslation()
  const cells = Array.from({ length: 9 }, (_, i) => i)

  return (
    <>
      <Helmet>
        <title>{t('notFound.metaTitle', { brand: brand.name })}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid aspect-square w-full max-w-sm grid-cols-3 gap-[3px] border-[3px] border-joint bg-joint" aria-hidden>
            {cells.map((i) =>
              i === 4 ? (
                <span key={i} className="block bg-ground shadow-[inset_0_4px_12px_rgb(0_0_0/0.12)]" />
              ) : (
                <Tile key={i} pattern="roseton" palette="marca" rotate={((i % 4) * 90) as 0 | 90 | 180 | 270} className="h-full w-full" />
              ),
            )}
          </div>
          <div>
            <p className="plate nums text-sm text-ink-3">404</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.8rem)]">{t('notFound.title')}</h1>
            <p className="mt-5 max-w-[44ch] text-[1.05rem] leading-relaxed text-ink-2">{t('notFound.body')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/propiedades" className={buttonClass('primary')}>
                {t('notFound.catalog')}
              </Link>
              <Link to="/" className={buttonClass('outline')}>
                {t('notFound.home')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
