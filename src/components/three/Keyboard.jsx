import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { Color } from 'three'
import layouts from '../../data/layouts.json'
import catalog from '../../data/catalog.json'
import { useConfig } from '../../store/useConfig'
import { buildKeys } from '../../lib/layoutKeys'
import {
  buildCapsGeometry,
  buildCaseGeometry,
  buildGrain,
  buildLegendAtlas,
  buildLegendsGeometry,
  paintZones,
  withoutSheen,
} from './keyboardMeshes'
import { useKeyPresses } from './useKeyPresses'

// Dimensions en unités de touche (1u = une touche standard ≈ 19 mm)
const CASE_PADDING = 0.45
const CASE_BOTTOM = -0.85
const CASE_TOP = 0.27 // le cadre cache le bas des touches
const PLASTIC_REFLECTION = 0.5 // plastique satiné : reflet blanc réduit de moitié, les teintes sombres restent sombres
const CAP_SHEEN = 0.014 // ce qu'il reste de ce reflet, mesuré puis retiré de la couleur des touches
const CASE_REFLECTION = 0.2 // polycarbonate mat : au-delà, le reflet fait virer le bleu nuit au violet et le noir au brun
const PLASTIC_SHEEN = 0.007 // même correction que CAP_SHEEN, pour le boîtier en polycarbonate
const CLOSE_DISTANCE = 15
const grain = buildGrain()
const TILT = 0.07 // inclinaison de frappe (radians)

/** Légende foncée sur keycap claire, et inversement. */
function legendColor(hex) {
  return new Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55 ? '#1a1b1e' : '#f2efea'
}

/**
 * Clavier complet en 4 objets 3D seulement : boîtier, plaque,
 * toutes les keycaps (fusionnées), toutes les légendes (fusionnées).
 */
export default function Keyboard() {
  const layoutId = useConfig((s) => s.layoutId)
  const caseColor = useConfig((s) => s.caseColor)
  const colors = useConfig((s) => s.colors)
  const caseMaterialId = useConfig((s) => s.caseMaterial)
  const keycapMaterialId = useConfig((s) => s.keycapMaterial)
  const caseMaterial = catalog.caseMaterials.find((m) => m.id === caseMaterialId)
  const keycapMaterial = catalog.keycapMaterials.find((m) => m.id === keycapMaterialId)
  // Rendu à la demande : on signale chaque modification faite hors de React.
  const invalidate = useThree((s) => s.invalidate)

  const caseTint = useMemo(
    () => withoutSheen(new Color(caseColor), caseMaterial.metalness ? 0 : PLASTIC_SHEEN),
    [caseColor, caseMaterial],
  )

  // Le grain ne se voit que de près : on l'ajoute au premier zoom, le démarrage reste léger.
  const controls = useThree((s) => s.controls)
  const [close, setClose] = useState(false)
  useEffect(() => {
    if (!controls || close) return
    const check = () => controls.getDistance() < CLOSE_DISTANCE && setClose(true)
    controls.addEventListener('change', check)
    return () => controls.removeEventListener('change', check)
  }, [controls, close])

  // Reconstruit seulement quand le format change.
  const { keys, width, depth, caps, legends, atlas, frame } = useMemo(() => {
    const { keys, width, depth } = buildKeys(layouts[layoutId])
    const labels = [...new Set(keys.map((k) => k.label).filter(Boolean))]
    const atlas = buildLegendAtlas(labels, invalidate)
    return {
      keys,
      width,
      depth,
      atlas,
      frame: buildCaseGeometry(width, depth, { padding: CASE_PADDING, bottom: CASE_BOTTOM, top: CASE_TOP }),
      caps: buildCapsGeometry(keys, width, depth),
      legends: buildLegendsGeometry(keys, width, depth, atlas),
    }
  }, [layoutId, invalidate])

  // Vrai clavier ou clic sur une keycap : la touche s'enfonce et le switch se fait entendre.
  const onCapPointerDown = useKeyPresses({ keys, caps, legends, invalidate })

  // Libère la mémoire GPU de l'ancien format.
  useEffect(
    () => () => {
      frame.dispose()
      caps.dispose()
      legends.dispose()
      atlas.texture.dispose()
    },
    [caps, legends, atlas, frame],
  )

  // Changer une couleur repeint les sommets, sans rien reconstruire.
  useLayoutEffect(() => {
    paintZones(caps, (zone) => colors[zone], CAP_SHEEN)
    paintZones(legends, (zone) => legendColor(colors[zone]))
    invalidate()
  }, [caps, legends, colors, invalidate])

  return (
    <group name="clavier" rotation={[TILT, 0, 0]}>
      {/* Boîtier */}
      <mesh geometry={frame} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={caseTint}
          metalness={caseMaterial.metalness}
          roughness={caseMaterial.roughness}
          specularIntensity={CASE_REFLECTION}
        />
      </mesh>

      {/* Plaque, visible entre les touches */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width + 0.2, depth + 0.2]} />
        {/* Même type de matière que le boîtier : un programme graphique de moins à préparer au démarrage */}
        <meshPhysicalMaterial color="#1d1f22" metalness={0.5} roughness={0.55} />
      </mesh>

      {/* Toutes les keycaps : un seul objet */}
      <mesh geometry={caps} castShadow receiveShadow onPointerDown={onCapPointerDown}>
        <meshPhysicalMaterial
          key={`${keycapMaterialId}-${close}`}
          vertexColors
          specularIntensity={PLASTIC_REFLECTION}
          roughness={keycapMaterial.roughness}
          metalness={0}
          normalMap={close && keycapMaterialId === 'pbt' ? grain : null}
          normalScale={[0.55, 0.55]}
        />
      </mesh>

      {/* Toutes les légendes : un seul objet, l'atlas sert de masque */}
      <mesh geometry={legends}>
        <meshBasicMaterial
          vertexColors
          alphaMap={atlas.texture}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
