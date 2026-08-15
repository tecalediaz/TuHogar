import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router-dom'
import { JuliaVoiceProvider } from '../../context/JuliaVoiceProvider'
import { Footer } from './Footer'
import { Header } from './Header'

export function RootLayout() {
  const { t } = useTranslation()

  return (
    <JuliaVoiceProvider>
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
          className="flex-1 scroll-mt-14 pt-14 md:scroll-mt-16 md:pt-16"
        >
          <Outlet />
        </main>
        <Footer />
      </div>
    </JuliaVoiceProvider>
  )
}
