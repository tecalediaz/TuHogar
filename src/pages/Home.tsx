import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { CtaSection } from '../components/sections/CtaSection'
import { FeaturedSection } from '../components/sections/FeaturedSection'
import { HeroSection } from '../components/sections/HeroSection'
import { HowItWorksSection } from '../components/sections/HowItWorksSection'
import { ServicesSection } from '../components/sections/ServicesSection'
import { StatsSection } from '../components/sections/StatsSection'
import { TestimonialsSection } from '../components/sections/TestimonialsSection'
import { brand } from '../config/brand'

export default function Home() {
  const { t } = useTranslation()

  return (
    <>
      <Helmet>
        <title>{t('home.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('home.metaDescription')} />
      </Helmet>
      <HeroSection />
      <StatsSection />
      <FeaturedSection />
      <ServicesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <CtaSection />
    </>
  )
}
