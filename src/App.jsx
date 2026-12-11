import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import Home from './pages/Home'
import Keyboards from './pages/Keyboards'
import About from './pages/About'
import Contact from './pages/Contact'
import Accessibility from './pages/Accessibility'
import NotFound from './pages/NotFound'

// Le configurateur embarque three.js (~1 Mo) : il n'est pas dans le bundle des pages vitrine.
const loadConfigurator = () => import('./pages/Configurator')
const Configurator = lazy(loadConfigurator)

/** Une fois la page affichée et le navigateur au repos, on précharge le configurateur. */
function usePrefetchConfigurator() {
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 2000))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    const id = idle(() => loadConfigurator())
    return () => cancel(id)
  }, [])
}

function Loading() {
  return (
    <div role="status" className="grid h-[calc(100svh-4rem)] place-items-center text-ink-muted">
      <p className="font-mono text-sm">Chargement de l’atelier 3D…</p>
    </div>
  )
}

export default function App() {
  usePrefetchConfigurator()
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
        <Route path="accessibilite" element={<Accessibility />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
