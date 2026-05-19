import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'

export function RootLayout() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido-principal"
        className="sr-only left-4 top-4 z-[300] rounded-lg bg-gold px-4 py-3 text-sm font-semibold text-carbon focus:not-sr-only focus:absolute focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-chocolate"
      >
        {t('a11y.skipToContent')}
      </a>
      <Header />
      <main
        id="contenido-principal"
        className="flex-1 scroll-mt-36 pt-[8.25rem] sm:pt-[8.5rem] md:scroll-mt-32 md:pt-32"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
