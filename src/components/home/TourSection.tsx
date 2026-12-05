import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateIcon } from '../ui/icons'

const Panorama360Viewer = lazy(() =>
  import('../panorama/Panorama360Viewer').then((m) => ({ default: m.Panorama360Viewer })),
)

export function TourSection() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="tour-title" className="px-2 sm:px-3">
      <div className="pano mx-auto max-w-[1680px] lg:grid-cols-3">
        <div className="flex flex-col justify-between gap-10 bg-tile p-6 sm:p-8 xl:p-10">
          <div>
            <h2 id="tour-title" className="display text-[clamp(2rem,3.6vw,3.4rem)]">
              {t('home.tour.title')}
            </h2>
            <p className="mt-4 max-w-[44ch] text-[1.05rem] leading-relaxed text-ink-2">{t('home.tour.lead')}</p>
          </div>
          <p className="flex items-center gap-3 text-sm text-ink-3">
            <span className="inline-flex h-9 w-9 items-center justify-center bg-ink text-ground">
              <RotateIcon className="h-4 w-4" />
            </span>
            {t('home.tour.hint')}
          </p>
        </div>
        <div id="tour-360" className="relative aspect-[4/3] bg-ink sm:aspect-[16/9] lg:col-span-2 lg:aspect-auto lg:min-h-[560px]">
          <Suspense fallback={<img src="/panoramas/interior-360.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />}>
            <Panorama360Viewer src="/panoramas/interior-360.jpg" ariaLabel={t('home.tour.aria')} className="absolute inset-0" />
          </Suspense>
          <span className="plate pointer-events-none absolute left-0 top-0 bg-marca px-3 py-1.5 text-[0.7rem] text-on-marca">
            360°
          </span>
        </div>
      </div>
    </section>
  )
}
