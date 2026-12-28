import { useEffect } from 'react'
import { Route, Routes } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import Home from './pages/Home'
import Keyboards from './pages/Keyboards'
import About from './pages/About'
import Contact from './pages/Contact'
import Accessibility from './pages/Accessibility'
import LazyConfigurator from './pages/LazyConfigurator'
import NotFound from './pages/NotFound'
import { loadConfigurator } from './lib/loadConfigurator'

/** Une fois la page affichée et le navigateur au repos, on précharge le configurateur. */
function usePrefetchConfigurator() {
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 2000))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    const id = idle(() => loadConfigurator().catch(() => {})) // un échec ici sera signalé à l'ouverture de la page
    return () => cancel(id)
  }, [])
}

export default function App() {
  usePrefetchConfigurator()
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="claviers" element={<Keyboards />} />
        <Route path="configurateur" element={<LazyConfigurator />} />
        <Route path="a-propos" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="accessibilite" element={<Accessibility />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
