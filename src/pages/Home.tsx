import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { CtaSection } from '../components/sections/CtaSection'
import { HeroPropertyTypePicks } from '../components/sections/HeroPropertyTypePicks'
import { HeroSection } from '../components/sections/HeroSection'
import { HeroTrustSection } from '../components/sections/HeroTrustSection'
import { PropertiesCarouselSection } from '../components/sections/PropertiesCarouselSection'
import { brand } from '../config/brand'

export default function Home() {
  const { t } = useTranslation()

  return (
    <>
      <Helmet>
        <title>{t('home.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('home.metaDescription')} />
      </Helmet>
      <div className="overflow-x-hidden">
        <HeroSection />
        <HeroPropertyTypePicks />
        <HeroTrustSection />
        <PropertiesCarouselSection />
        <CtaSection />
      </div>
    </>
  )
}
