import { useMemo } from 'react'
import { RoundedBox, Text } from '@react-three/drei'
import { Color } from 'three'
import layouts from '../../data/layouts.json'
import { useConfig } from '../../store/useConfig'

// Dimensions en unités de touche (1u = une touche standard)
const GAP = 0.08 // espace entre deux keycaps
const CAP_HEIGHT = 0.45
const CASE_PADDING = 0.45
const CASE_HEIGHT = 0.9
const TILT = 0.07 // inclinaison de frappe (radians)

/** Transforme les rangées du JSON en touches positionnées. */
function buildKeys(layout) {
  const keys = []
  layout.rows.forEach((row, r) => {
    let x = 0
    row.forEach((key, i) => {
      const w = key.w ?? 1
      keys.push({
        id: `${r}-${i}`,
        label: key.l,
        zone: key.z ?? 'alpha',
        w,
        x: x + w / 2,
        row: r,
      })
      x += w
    })
  })
  const width = Math.max(...layout.rows.map((row) => row.reduce((sum, k) => sum + (k.w ?? 1), 0)))
  return { keys, width, depth: layout.rows.length }
}

/** Légende foncée sur keycap claire, et inversement. */
function legendColor(hex) {
  return new Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55 ? '#1a1b1e' : '#f2efea'
}

function Keycap({ keyData, color, position }) {
  const { w, label } = keyData
  const capW = w - GAP
  const capD = 1 - GAP
  return (
    <group position={position}>
      <RoundedBox args={[capW, CAP_HEIGHT, capD]} radius={0.09} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.55} metalness={0} />
      </RoundedBox>
      {label && (
        <Text
          position={[-capW / 2 + 0.14, CAP_HEIGHT / 2 + 0.002, -capD / 2 + 0.14]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={label.length > 3 ? 0.13 : 0.2}
          anchorX="left"
          anchorY="top"
          color={legendColor(color)}
        >
          {label}
        </Text>
      )}
    </group>
  )
}

export default function Keyboard() {
  const layoutId = useConfig((s) => s.layoutId)
  const caseColor = useConfig((s) => s.caseColor)
  const colors = useConfig((s) => s.colors)

  const { keys, width, depth } = useMemo(() => buildKeys(layouts[layoutId]), [layoutId])

  return (
    <group rotation={[TILT, 0, 0]}>
      {/* Boîtier */}
      <RoundedBox
        args={[width + CASE_PADDING * 2, CASE_HEIGHT, depth + CASE_PADDING * 2]}
        radius={0.22}
        smoothness={6}
        position={[0, -CASE_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={caseColor} metalness={0.85} roughness={0.32} />
      </RoundedBox>

      {/* Plaque, visible entre les touches */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width + 0.1, depth + 0.1]} />
        <meshStandardMaterial color="#121315" metalness={0.6} roughness={0.5} />
      </mesh>

      {/* Keycaps */}
      {keys.map((k) => (
        <Keycap
          key={k.id}
          keyData={k}
          color={colors[k.zone]}
          position={[k.x - width / 2, CAP_HEIGHT / 2 + 0.12, k.row - (depth - 1) / 2]}
        />
      ))}
    </group>
  )
}
