import { lazy, Suspense } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { PageTransition } from './components/layout/PageTransition'
import { Preloader } from './components/layout/Preloader'
import { RootLayout } from './components/layout/RootLayout'

const Home = lazy(() => import('./pages/Home'))
const Properties = lazy(() => import('./pages/Properties'))
const PropertyDetail = lazy(() => import('./pages/PropertyDetail'))
const Contact = lazy(() => import('./pages/Contact'))

function RouteFallback() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-cream text-muted">
      <div className="h-10 w-10 animate-pulse rounded-full bg-gold/30" aria-hidden />
      <p className="text-sm font-medium">{t('app.loadingView')}</p>
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Preloader />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<RootLayout />}>
              <Route element={<PageTransition />}>
                <Route index element={<Home />} />
                <Route path="propiedades" element={<Properties />} />
                <Route path="propiedades/:slug" element={<PropertyDetail />} />
                <Route path="contacto" element={<Contact />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </HelmetProvider>
  )
}
