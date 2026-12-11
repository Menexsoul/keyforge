import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bounds, ContactShadows, Environment, Lightformer, OrbitControls, useBounds } from '@react-three/drei'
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
  return (
    <Canvas
      shadows="percentage"
      frameloop="demand" // une image n'est calculée que si quelque chose change
      dpr={[1, 1.75]} // plafonné : au-delà, coût GPU élevé pour un gain invisible
      camera={{ position: [0, 13, 17], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      role="img"
      aria-label="Aperçu 3D du clavier configuré. Faites glisser pour le tourner, molette ou pincement pour zoomer."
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
        <Lightformer form="rect" intensity={0.8} color="#ff5a1f" position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer form="circle" intensity={1.5} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={4} />
      </Environment>

      <Suspense fallback={null}>
        <FittedBounds>
          <Keyboard />
          <FitOnLayoutChange />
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
  )
}
