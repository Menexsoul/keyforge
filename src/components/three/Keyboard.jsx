import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Color } from 'three'
import layouts from '../../data/layouts.json'
import catalog from '../../data/catalog.json'
import { useConfig } from '../../store/useConfig'
import { buildKeys } from '../../lib/layoutKeys'
import { buildCapsGeometry, buildLegendAtlas, buildLegendsGeometry, paintZones } from './keyboardMeshes'
import { useKeyPresses } from './useKeyPresses'

// Dimensions en unités de touche (1u = une touche standard ≈ 19 mm)
const CASE_PADDING = 0.45
const CASE_HEIGHT = 0.9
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

  // Reconstruit seulement quand le format change.
  const { keys, width, depth, caps, legends, atlas } = useMemo(() => {
    const { keys, width, depth } = buildKeys(layouts[layoutId])
    const labels = [...new Set(keys.map((k) => k.label).filter(Boolean))]
    const atlas = buildLegendAtlas(labels, invalidate)
    return {
      keys,
      width,
      depth,
      atlas,
      caps: buildCapsGeometry(keys, width, depth),
      legends: buildLegendsGeometry(keys, width, depth, atlas),
    }
  }, [layoutId, invalidate])

  // Vrai clavier ou clic sur une keycap : la touche s'enfonce et le switch se fait entendre.
  const onCapPointerDown = useKeyPresses({ keys, caps, legends, invalidate })

  // Libère la mémoire GPU de l'ancien format.
  useEffect(
    () => () => {
      caps.dispose()
      legends.dispose()
      atlas.texture.dispose()
    },
    [caps, legends, atlas],
  )

  // Changer une couleur repeint les sommets, sans rien reconstruire.
  useLayoutEffect(() => {
    paintZones(caps, (zone) => colors[zone])
    paintZones(legends, (zone) => legendColor(colors[zone]))
    invalidate()
  }, [caps, legends, colors, invalidate])

  return (
    <group rotation={[TILT, 0, 0]}>
      {/* Boîtier */}
      <RoundedBox
        args={[width + CASE_PADDING * 2, CASE_HEIGHT, depth + CASE_PADDING * 2]}
        radius={0.22}
        smoothness={6}
        position={[0, -CASE_HEIGHT / 2 + 0.05, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={caseColor} metalness={caseMaterial.metalness} roughness={caseMaterial.roughness} />
      </RoundedBox>

      {/* Plaque, visible entre les touches */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width + 0.1, depth + 0.1]} />
        <meshStandardMaterial color="#121315" metalness={0.6} roughness={0.5} />
      </mesh>

      {/* Toutes les keycaps : un seul objet */}
      <mesh geometry={caps} castShadow receiveShadow onPointerDown={onCapPointerDown}>
        <meshStandardMaterial vertexColors roughness={keycapMaterial.roughness} metalness={0} />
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
