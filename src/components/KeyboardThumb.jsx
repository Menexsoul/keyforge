import { useId, useMemo } from 'react'
import layouts from '../data/layouts.json'
import { buildKeys } from '../lib/layoutKeys'

const PAD = 0.4
const GAP = 0.1

/**
 * Vignette SVG d'un clavier, vue de dessus : légère (aucune 3D),
 * utilisée sur l'accueil et la page Claviers.
 */
export default function KeyboardThumb({ layoutId, caseColor, colors, className = '' }) {
  const { keys, width, depth } = useMemo(() => buildKeys(layouts[layoutId]), [layoutId])
  const shadeId = useId() // plusieurs vignettes par page : chaque dégradé a son propre id
  const vbW = width + PAD * 2
  const vbH = depth + PAD * 2

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={className}
      role="img"
      aria-label={`Clavier ${layouts[layoutId].name}`}
    >
      <rect width={vbW} height={vbH} rx={0.35} fill={caseColor} />
      <rect width={vbW} height={vbH} rx={0.35} fill={`url(#${shadeId})`} />
      <defs>
        <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {keys.map((k) => {
        const x = PAD + k.x - k.w / 2 + GAP / 2
        const y = PAD + k.z - k.h / 2 + GAP / 2
        const w = k.w - GAP
        const h = k.h - GAP
        const fill = colors[k.zone]
        return (
          <g key={k.id}>
            {/* flanc de la keycap (plus sombre) puis dessus */}
            <rect x={x} y={y} width={w} height={h} rx={0.12} fill={fill} />
            <rect x={x} y={y} width={w} height={h} rx={0.12} fill="#000" fillOpacity={0.28} />
            <rect x={x + 0.1} y={y + 0.06} width={w - 0.2} height={h - 0.2} rx={0.1} fill={fill} />
          </g>
        )
      })}
    </svg>
  )
}
