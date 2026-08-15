import { useTranslation } from 'react-i18next'
import { HeroAiSearch } from './HeroAiSearch'
import { HeroFeaturedSpotlight } from './HeroFeaturedSpotlight'
import { HeroTypewriterTitle } from './HeroTypewriterTitle'

const heroBg = '/flat-lay-real-estate-concept.jpg'

export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="relative isolate -mt-14 min-h-[100dvh] overflow-hidden border-b border-edge pt-14 md:-mt-16 md:pt-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <img
          src={heroBg}
          alt=""
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/70 to-ink/92" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-7xl flex-col justify-center px-4 py-12 md:min-h-[calc(100dvh-4rem)] md:px-8 md:py-16 lg:py-20">
        <div className="mx-auto w-full max-w-3xl text-center">
          <HeroTypewriterTitle />
        </div>

        <div id="tour-assistant" className="mt-8 scroll-mt-28 md:mt-10 md:scroll-mt-32">
          <HeroAiSearch />
        </div>

        <HeroFeaturedSpotlight />
      </div>

      <span className="sr-only">{t('hero.imageAlt')}</span>
    </section>
  )
}
