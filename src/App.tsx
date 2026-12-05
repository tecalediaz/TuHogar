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
const NotFound = lazy(() => import('./pages/NotFound'))

function RouteFallback() {
  const { t } = useTranslation()
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-ink-3">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 bg-marca animate-[pulse-dot_1.1s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      <p className="plate text-xs">{t('app.loadingView')}</p>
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
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </HelmetProvider>
  )
}
