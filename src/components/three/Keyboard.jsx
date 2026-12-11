import { useMemo } from 'react'
import { RoundedBox, Text } from '@react-three/drei'
import { Color, Shape } from 'three'
import layouts from '../../data/layouts.json'
import catalog from '../../data/catalog.json'
import { useConfig } from '../../store/useConfig'
import { buildKeys } from '../../lib/layoutKeys'
import { ROW_PROFILES, dishAt, getKeycapGeometry, topSize } from './keycapGeometry'

// Dimensions en unités de touche (1u = une touche standard ≈ 19 mm)
const GAP = 0.06 // jeu entre deux keycaps
const PLATE_Y = 0.12 // hauteur de la plaque sur laquelle reposent les keycaps
const CASE_PADDING = 0.45
const CASE_HEIGHT = 0.9
const TILT = 0.07 // inclinaison de frappe (radians)

/** Légende foncée sur keycap claire, et inversement. */
function legendColor(hex) {
  return new Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55 ? '#1a1b1e' : '#f2efea'
}

// Flèche dessinée en 3D : aucune police ne manque de glyphe.
const ARROW_SHAPE = (() => {
  const s = new Shape()
  s.moveTo(0, 0.11)
  s.lineTo(-0.075, 0.02)
  s.lineTo(-0.022, 0.02)
  s.lineTo(-0.022, -0.1)
  s.lineTo(0.022, -0.1)
  s.lineTo(0.022, 0.02)
  s.lineTo(0.075, 0.02)
  s.closePath()
  return s
})()
const ARROWS = { '↑': 0, '←': Math.PI / 2, '↓': Math.PI, '→': -Math.PI / 2 }

function Legend({ label, color, w, d, profile }) {
  const { height, slope } = ROW_PROFILES[Math.min(profile, ROW_PROFILES.length - 1)]
  const top = topSize(w, d)
  const isArrow = label in ARROWS

  // Les flèches sont centrées, les autres légendes en haut à gauche.
  const x = isArrow ? 0 : -top.width / 2 + 0.07
  const z = isArrow ? top.shift : top.shift - top.depth / 2 + 0.07
  const y = height - z * slope - dishAt(x) + 0.004

  return (
    <group position={[x, y, z]} rotation={[Math.atan(slope), 0, 0]}>
      {isArrow ? (
        <mesh rotation={[-Math.PI / 2, 0, ARROWS[label]]}>
          <shapeGeometry args={[ARROW_SHAPE]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ) : (
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={label.length > 3 ? 0.12 : 0.19}
          maxWidth={top.width - 0.1}
          anchorX="left"
          anchorY="top"
          color={color}
        >
          {label}
        </Text>
      )}
    </group>
  )
}

function Keycap({ keyData, color, roughness, position }) {
  const { w, h, label, profile } = keyData
  const capW = w - GAP
  const capD = h - GAP
  const geometry = getKeycapGeometry(capW, capD, profile)
  return (
    <group position={position}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={roughness} metalness={0} />
      </mesh>
      {label && <Legend label={label} color={legendColor(color)} w={capW} d={capD} profile={profile} />}
    </group>
  )
}

export default function Keyboard() {
  const layoutId = useConfig((s) => s.layoutId)
  const caseColor = useConfig((s) => s.caseColor)
  const colors = useConfig((s) => s.colors)
  const caseMaterialId = useConfig((s) => s.caseMaterial)
  const keycapMaterialId = useConfig((s) => s.keycapMaterial)
  const caseMaterial = catalog.caseMaterials.find((m) => m.id === caseMaterialId)
  const keycapMaterial = catalog.keycapMaterials.find((m) => m.id === keycapMaterialId)

  const { keys, width, depth } = useMemo(() => buildKeys(layouts[layoutId]), [layoutId])

  return (
    <group rotation={[TILT, 0, 0]}>
      {/* Boîtier en aluminium */}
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

      {/* Keycaps */}
      {keys.map((k) => (
        <Keycap
          key={k.id}
          keyData={k}
          color={colors[k.zone]}
          roughness={keycapMaterial.roughness}
          position={[k.x - width / 2, PLATE_Y, k.z - depth / 2]}
        />
      ))}
    </group>
  )
}
