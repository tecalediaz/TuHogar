import { useTranslation } from 'react-i18next'
import { useGsapReveal } from '../../hooks/useGsapReveal'

const SERVICE_KEYS = ['0', '1', '2', '3'] as const

export function ServicesSection() {
  const { t } = useTranslation()
  const ref = useGsapReveal<HTMLElement>({ y: 40, stagger: 0.1 })

  return (
    <section ref={ref} className="bg-sand py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <header className="lg:sticky lg:top-28">
            <h2 data-reveal className="font-display text-4xl text-carbon md:text-5xl">
              {t('services.title')}
            </h2>
          </header>
          <div className="grid gap-6">
            {SERVICE_KEYS.map((key, i) => (
              <article
                key={key}
                data-reveal
                className={[
                  'rounded-3xl bg-surface p-8 shadow-[0_18px_60px_-40px_rgba(60,47,47,0.45)] ring-1 ring-black/5',
                  i % 2 === 1 ? 'lg:translate-x-6' : '',
                ].join(' ')}
              >
                <h3 className="font-display text-2xl text-carbon">{t(`services.items.${key}.title`)}</h3>
                <p className="mt-3 text-muted">{t(`services.items.${key}.body`)}</p>
              </article>
            ))}
          </div>
        </div>
        </div>
    </section>
  )
}
