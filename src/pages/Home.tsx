import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { ClosingCta } from '../components/home/ClosingCta'
import { FaqSection } from '../components/home/FaqSection'
import { HeroMosaic } from '../components/home/HeroMosaic'
import { LatestListings } from '../components/home/LatestListings'
import { ProcessSteps } from '../components/home/ProcessSteps'
import { TourSection } from '../components/home/TourSection'
import { TypePicks } from '../components/home/TypePicks'
import { ZonesBand } from '../components/home/ZonesBand'
import { brand } from '../config/brand'

export default function Home() {
  const { t } = useTranslation()

  return (
    <>
      <Helmet>
        <title>{t('home.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('home.metaDescription')} />
      </Helmet>
      <HeroMosaic />
      <TypePicks />
      <LatestListings />
      <ZonesBand />
      <ProcessSteps />
      <TourSection />
      <FaqSection />
      <ClosingCta />
    </>
  )
}
