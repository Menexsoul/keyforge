import Scene from '../components/three/Scene'
import ConfigPanel from '../components/ConfigPanel'
import { usePageTitle } from '../lib/usePageTitle'

/**
 * Page du configurateur, chargée à la demande (React.lazy) :
 * three.js n'est téléchargé que si le visiteur ouvre cette page.
 * Mobile : aperçu 3D collé en haut, options qui défilent dessous, prix collé en bas.
 * Desktop : aperçu sur 2 colonnes, panneau à droite avec son propre défilement.
 */
export default function Configurator() {
  usePageTitle('Configurateur')
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,2fr)_minmax(24rem,1fr)]">
      <section
        id="apercu-3d"
        aria-label="Aperçu 3D du clavier"
        className="sticky top-16 z-10 h-[42svh] rounded-lg bg-bg lg:static lg:h-auto lg:min-h-0"
      >
        <Scene />
      </section>
      <ConfigPanel />
    </div>
  )
}
