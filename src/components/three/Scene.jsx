import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bounds, ContactShadows, Environment, Lightformer, OrbitControls, useBounds } from '@react-three/drei'
import { Vector3 } from 'three'
import CompactFit from './CompactFit'
import Keyboard from './Keyboard'
import Snapshot from './Snapshot'
import SoundToggle from '../SoundToggle'
import { useConfig } from '../../store/useConfig'
import { useMediaQuery } from '../../lib/useMediaQuery'

/** Recadre la caméra sur le clavier quand le format change. */
function FitOnLayoutChange() {
  const bounds = useBounds()
  const layoutId = useConfig((s) => s.layoutId)
  useEffect(() => {
    bounds.refresh().clip().fit()
  }, [bounds, layoutId])
  return null
}

const UP = new Vector3(0, 1, 0)
const START = [0, 13, 17]

/**
 * Donne aux boutons (hors de la 3D) l'accès à la caméra et aux contrôles.
 * On écrit dans une ref : aucun nouveau rendu React.
 */
function ViewBridge({ viewRef, compactReset }) {
  const bounds = useBounds()
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!controls) return
    const offset = () => camera.position.clone().sub(controls.target)
    const apply = (v) => {
      camera.position.copy(controls.target).add(v)
      controls.update()
      invalidate()
    }
    viewRef.current = {
      rotate: (angle) => apply(offset().applyAxisAngle(UP, angle)),
      zoom: (factor) => {
        const v = offset()
        const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, v.length() * factor))
        apply(v.setLength(len))
      },
      reset: () => {
        if (compactReset.current) return compactReset.current()
        controls.target.set(0, 0, 0)
        apply(new Vector3(...START))
        bounds.refresh().clip().fit()
      },
    }
  }, [bounds, camera, controls, invalidate, viewRef, compactReset])
  return null
}

const VIEW_BUTTONS = [
  { label: 'Tourner vers la gauche', icon: '↺', run: (v) => v.rotate(-Math.PI / 8) },
  { label: 'Tourner vers la droite', icon: '↻', run: (v) => v.rotate(Math.PI / 8) },
  { label: 'Zoomer', icon: '+', run: (v) => v.zoom(0.85) },
  { label: 'Dézoomer', icon: '−', run: (v) => v.zoom(1.18) },
  { label: 'Recentrer la vue', icon: '⌖', run: (v) => v.reset(), recentre: true },
]

/** En développement : expose le moteur de rendu pour mesurer (draw calls, triangles). */
function DevStats() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (import.meta.env.DEV) window.__keyforgeGl = gl
  }, [gl])
  return null
}

/**
 * Sur ordinateur (sur mobile, voir CompactFit).
 * Marge de recadrage selon la forme de l'aperçu : serrée sur grand écran large,
 * plus lâche sur mobile (aperçu étroit) pour que ni le clavier ni son ombre ne soient rognés.
 */
function FittedBounds({ compact, children }) {
  const { width, height } = useThree((s) => s.size)
  const aspect = width / height
  const margin = aspect >= 1.6 ? 0.8 : aspect >= 1.1 ? 0.97 : 1.1
  return (
    <Bounds fit={!compact} clip={!compact} observe={!compact} margin={margin}>
      {children}
    </Bounds>
  )
}

/**
 * Scène du configurateur : éclairage studio construit localement
 * (aucun fichier HDRI à télécharger), ombre de contact, caméra orbitale.
 */
export default function Scene({ captureRef }) {
  const viewRef = useRef(null)
  const layoutId = useConfig((s) => s.layoutId)
  const compact = useMediaQuery('(width < 62rem)')
  const compactReset = useRef(null)
  // Le conseil « Glissez pour tourner » disparaît dès qu'on tourne ou zoome, et revient avec « Recentrer ».
  const [moved, setMoved] = useState(false)
  const handling = useRef(false) // vrai pendant un geste (la caméra bouge aussi seule, à l'arrivée)
  return (
    <div className="relative h-full short:pr-80">
      <Canvas
        style={{ width: 'calc(100% + 2rem)', marginInline: '-1rem' }} // jusqu'aux bords de la page : rien ne semble coupé
        shadows="percentage"
        flat // pas de correction de tons : les couleurs restent celles des pastilles
        frameloop="demand" // une image n'est calculée que si quelque chose change
        dpr={[1, 1.75]} // plafonné : au-delà, coût GPU élevé pour un gain invisible
        camera={{ position: [0, 13, 17], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <DevStats />
        <Snapshot captureRef={captureRef} />
        {/* Lumière principale à l'arrière gauche : les dessus prennent la lumière, les flancs face à nous restent dans l'ombre */}
        <directionalLight
          position={[-7, 14, -4]}
          intensity={1.5}
          color="#fff6ea"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-radius={3}
        />

        {/* Lumière de face, basse : éclaire l'avant du boîtier sans aplatir les dessus */}
        <directionalLight position={[2, 1.5, 12]} intensity={0.25} />

        {/* Studio : pièce gris clair et boîtes à lumière, pour des reflets doux sur le métal */}
        <Environment resolution={128} environmentIntensity={0.93}>
          <color attach="background" args={['#6d7075']} />
          <Lightformer form="rect" intensity={1.7} position={[-3, 9, -5]} scale={[20, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} position={[-10, 3, 3]} scale={[8, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} position={[10, 4, 2]} scale={[8, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.12} position={[0, -7, 8]} scale={[60, 20, 1]} target={[0, 0, 0]} />
        </Environment>

        <Suspense fallback={null}>
          <FittedBounds compact={compact}>
            <Keyboard />
            {compact ? <CompactFit resetRef={compactReset} /> : <FitOnLayoutChange />}
            <ViewBridge viewRef={viewRef} compactReset={compactReset} />
          </FittedBounds>
        </Suspense>

        <ContactShadows
          key={layoutId}
          frames={1}
          position={[0, -1.25, 0]}
          opacity={0.7}
          scale={34}
          blur={1.7}
          far={3}
        />

        <OrbitControls
          makeDefault
          onStart={() => (handling.current = true)}
          onChange={() => handling.current && setMoved(true)}
          onEnd={() => (handling.current = false)}
          enablePan={false}
          minDistance={8}
          maxDistance={compact ? Infinity : 32}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2.15}
        />
      </Canvas>

      {/* Alternative au glisser et au pincement (WCAG 2.5.1 et 2.5.7) : tout se fait aussi au clavier */}
      <div className="absolute inset-x-0 bottom-2 flex flex-wrap items-center justify-center gap-2 px-2 short:inset-y-0 short:left-auto">
        <p
          className={`pointer-events-none absolute bottom-full mb-1 text-xs text-ink-muted sm:hidden ${moved ? 'invisible' : ''}`}
        >
          Glissez pour tourner
        </p>
        <p className={`hidden text-xs text-ink-muted sm:block short:hidden ${moved ? 'invisible' : ''}`}>
          Glissez pour tourner · tapez sur votre clavier pour entendre le switch
        </p>
        <div className="flex gap-1 rounded-md border border-line bg-surface/90 p-1 backdrop-blur">
          {VIEW_BUTTONS.map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={b.label}
              title={b.label}
              onClick={() => {
                if (!viewRef.current) return
                b.run(viewRef.current)
                setMoved(!b.recentre)
              }}
              className="grid size-11 place-items-center rounded-sm text-lg hover:bg-surface-raised"
            >
              <span aria-hidden="true">{b.icon}</span>
            </button>
          ))}
          <SoundToggle />
        </div>
      </div>
    </div>
  )
}
