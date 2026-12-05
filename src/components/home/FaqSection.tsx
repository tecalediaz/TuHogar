import { useTranslation } from 'react-i18next'
import { PlusIcon } from '../ui/icons'
import { SectionHead } from './SectionHead'

export function FaqSection() {
  const { t } = useTranslation()
  const items = t('home.faq.items', { returnObjects: true }) as { q: string; a: string }[]

  return (
    <section aria-labelledby="faq-title" className="px-2 py-20 sm:px-3 md:py-28">
      <div className="mx-auto grid max-w-[1680px] gap-10 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead
          id="faq-title"
          title={t('home.faq.title')}
          lead={t('home.faq.lead')}
          link={{ to: '/contacto', label: t('home.faq.contact') }}
          className="px-2 sm:px-5 md:flex-col md:items-start md:justify-start"
        />
        <div className="pano">
          {items.map((item) => (
            <details key={item.q} className="group bg-tile open:bg-tile">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 text-[1.08rem] font-semibold [font-stretch:104%] hover:bg-ground sm:px-6 [&::-webkit-details-marker]:hidden">
                {item.q}
                <PlusIcon className="h-5 w-5 shrink-0 text-marca-ink transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[64ch] px-5 pb-6 leading-relaxed text-ink-2 sm:px-6">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
