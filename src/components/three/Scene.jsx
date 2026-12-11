import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bounds, ContactShadows, Environment, Lightformer, OrbitControls, useBounds } from '@react-three/drei'
import { Vector3 } from 'three'
import Keyboard from './Keyboard'
import { useConfig } from '../../store/useConfig'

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
function ViewBridge({ viewRef }) {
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
        controls.target.set(0, 0, 0)
        apply(new Vector3(...START))
        bounds.refresh().clip().fit()
      },
    }
  }, [bounds, camera, controls, invalidate, viewRef])
  return null
}

const VIEW_BUTTONS = [
  { label: 'Tourner vers la gauche', icon: '↺', run: (v) => v.rotate(-Math.PI / 8) },
  { label: 'Tourner vers la droite', icon: '↻', run: (v) => v.rotate(Math.PI / 8) },
  { label: 'Zoomer', icon: '+', run: (v) => v.zoom(0.85) },
  { label: 'Dézoomer', icon: '−', run: (v) => v.zoom(1.18) },
  { label: 'Recentrer la vue', icon: '⌖', run: (v) => v.reset() },
]

/** Couper / remettre le son des switchs. aria-pressed : le lecteur d'écran annonce l'état. */
function SoundToggle() {
  const soundOn = useConfig((s) => s.soundOn)
  const toggleSound = useConfig((s) => s.toggleSound)
  return (
    <button
      type="button"
      aria-pressed={soundOn}
      aria-label="Son des switchs"
      title={soundOn ? 'Couper le son des switchs' : 'Activer le son des switchs'}
      onClick={toggleSound}
      className="grid size-11 place-items-center rounded-sm hover:bg-surface-raised"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 9h3l5-4v14l-5-4H4z" />
        {soundOn ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9l5 6M21 9l-5 6" />}
      </svg>
    </button>
  )
}

/** En développement : expose le moteur de rendu pour mesurer (draw calls, triangles). */
function DevStats() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (import.meta.env.DEV) window.__keyforgeGl = gl
  }, [gl])
  return null
}

/**
 * Marge de recadrage selon la forme de l'aperçu : serrée sur grand écran large,
 * plus lâche sur mobile (aperçu étroit) pour que le clavier ne soit pas rogné.
 */
function FittedBounds({ children }) {
  const { width, height } = useThree((s) => s.size)
  const aspect = width / height
  const margin = aspect >= 1.6 ? 0.72 : aspect >= 1.1 ? 0.88 : 1.05
  return (
    <Bounds fit clip observe margin={margin}>
      {children}
    </Bounds>
  )
}

/**
 * Scène du configurateur : éclairage studio construit localement
 * (aucun fichier HDRI à télécharger), ombre de contact, caméra orbitale.
 */
export default function Scene() {
  const viewRef = useRef(null)
  return (
    <div className="relative h-full">
      <Canvas
        shadows="percentage"
        frameloop="demand" // une image n'est calculée que si quelque chose change
        dpr={[1, 1.75]} // plafonné : au-delà, coût GPU élevé pour un gain invisible
        camera={{ position: [0, 13, 17], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <DevStats />
        <ambientLight intensity={0.25} />
        <directionalLight
          position={[6, 12, 6]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-bias={-0.0004}
        />

        {/* Studio : softboxes virtuelles qui donnent les reflets sur le métal */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 6, -6]} scale={[14, 4, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[-8, 3, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer
            form="rect"
            intensity={0.8}
            color="#ff5a1f"
            position={[8, 2, 0]}
            rotation-y={-Math.PI / 2}
            scale={[6, 1.5, 1]}
          />
          <Lightformer form="circle" intensity={1.5} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={4} />
        </Environment>

        <Suspense fallback={null}>
          <FittedBounds>
            <Keyboard />
            <FitOnLayoutChange />
            <ViewBridge viewRef={viewRef} />
          </FittedBounds>
        </Suspense>

        <ContactShadows position={[0, -1.25, 0]} opacity={0.55} scale={34} blur={2.6} far={4} />

        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={8}
          maxDistance={32}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2.15}
        />
      </Canvas>

      {/* Alternative au glisser et au pincement (WCAG 2.5.1 et 2.5.7) : tout se fait aussi au clavier */}
      <div className="absolute inset-x-0 bottom-2 flex flex-wrap items-center justify-center gap-2 px-2">
        <p className="hidden text-xs text-ink-muted sm:block">
          Glissez pour tourner · tapez sur votre clavier pour entendre le switch
        </p>
        <div className="flex gap-1 rounded-md border border-line bg-surface/90 p-1 backdrop-blur">
          {VIEW_BUTTONS.map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={b.label}
              title={b.label}
              onClick={() => viewRef.current && b.run(viewRef.current)}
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
