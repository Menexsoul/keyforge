import { useRef, useState } from 'react'
import ErrorBoundary from '../components/ErrorBoundary'
import FlatPreview from '../components/FlatPreview'
import Scene from '../components/three/Scene'
import ConfigPanel from '../components/ConfigPanel'
import { usePageMeta } from '../lib/usePageMeta'
import { hasWebGL } from '../lib/webgl'

/**
 * Page du configurateur, chargée à la demande (React.lazy) :
 * three.js n'est téléchargé que si le visiteur ouvre cette page.
 * Mobile : aperçu 3D collé en haut, options qui défilent dessous, prix collé en bas.
 * Au défilement, le vide au-dessus du clavier glisse sous l'en-tête : plus de place pour les options (style.css).
 * Desktop : aperçu sur 2 colonnes, panneau à droite avec son propre défilement.
 * La hauteur retire l'en-tête (4rem) et son trait (1px) : sinon la page défile aussi, d'un pixel.
 */
export default function Configurator() {
  usePageMeta('configurateur')
  const [canUse3D] = useState(hasWebGL)
  const captureRef = useRef(null) // rempli par la scène 3D : photo du clavier pour le récapitulatif
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:h-[calc(100svh-4rem-1px)] lg:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,2fr)_minmax(24rem,1fr)]">
      <section
        id="apercu-3d"
        aria-label="Aperçu 3D du clavier"
        className="sticky z-10 rounded-lg bg-bg lg:static lg:min-h-0"
      >
        {canUse3D ? (
          <ErrorBoundary fallback={<FlatPreview />}>
            <Scene captureRef={captureRef} />
          </ErrorBoundary>
        ) : (
          <FlatPreview />
        )}
      </section>
      <ConfigPanel captureRef={captureRef} />
    </div>
  )
}
