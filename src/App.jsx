import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import Home from './pages/Home'
import Keyboards from './pages/Keyboards'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

// Le configurateur embarque three.js (~1 Mo) : il n'est chargé qu'à l'ouverture de sa page.
const Configurator = lazy(() => import('./pages/Configurator'))

function Loading() {
  return (
    <div role="status" className="grid h-[calc(100svh-4rem)] place-items-center text-ink-muted">
      <p className="font-mono text-sm">Chargement de l’atelier 3D…</p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="claviers" element={<Keyboards />} />
        <Route
          path="configurateur"
          element={
            <Suspense fallback={<Loading />}>
              <Configurator />
            </Suspense>
          }
        />
        <Route path="a-propos" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
