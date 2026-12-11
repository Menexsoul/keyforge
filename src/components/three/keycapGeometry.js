import { BufferGeometry, Float32BufferAttribute } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Géométrie de keycap « profil Cherry », générée par le code.
 *
 * Une keycap est une forme évasée : une base arrondie, des flancs qui se
 * resserrent, et un dessus creusé en cuvette cylindrique (dish). La hauteur
 * et l'inclinaison du dessus dépendent de la rangée, comme sur un vrai clavier
 * sculpté : la rangée du haut est la plus haute et penche vers l'utilisateur.
 *
 * Toutes les mesures sont en unités de touche (1u ≈ 19 mm).
 */

export const ROW_PROFILES = [
  { height: 0.5, slope: 0.2 }, // R0 : touches de fonction
  { height: 0.47, slope: 0.14 }, // R1 : chiffres
  { height: 0.42, slope: 0.07 }, // R2 : AZERTY
  { height: 0.4, slope: 0 }, // R3 : rangée de repos (QSDF)
  { height: 0.42, slope: -0.08 }, // R4 : WXCV
  { height: 0.42, slope: -0.08 }, // R5 : barre d'espace
]

const CORNER_SEGMENTS = 5 // points par coin arrondi
const TAPER_X = 0.13 // resserrement de chaque côté, de la base au dessus
const TAPER_Z = 0.14
const TOP_SHIFT = -0.035 // le dessus est légèrement décalé vers l'arrière
const BEVEL = 0.035 // arrondi entre les flancs et le dessus
const DISH_DEPTH = 0.03
const DISH_HALF_WIDTH = 0.34 // largeur de la cuvette (constante, même sur la barre d'espace)
const TOP_RINGS = 4 // anneaux concentriques pour suivre la courbe de la cuvette

/** Points d'un rectangle arrondi (centré), dans le plan x/z. */
function roundedRect(w, d, r) {
  const hw = w / 2
  const hd = d / 2
  const corners = [
    [hw - r, hd - r, 0],
    [-hw + r, hd - r, Math.PI / 2],
    [-hw + r, -hd + r, Math.PI],
    [hw - r, -hd + r, Math.PI * 1.5],
  ]
  const pts = []
  for (const [cx, cz, a0] of corners) {
    for (let i = 0; i <= CORNER_SEGMENTS; i++) {
      const a = a0 + (i / CORNER_SEGMENTS) * (Math.PI / 2)
      pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)])
    }
  }
  return pts
}

/** Profondeur de la cuvette à l'abscisse x (cylindre, axe avant-arrière). */
export function dishAt(x) {
  const t = Math.min(1, Math.abs(x) / DISH_HALF_WIDTH)
  return DISH_DEPTH * (1 - t * t)
}

/** Dimensions du dessus d'une keycap, utiles pour placer la légende. */
export function topSize(w, d) {
  return { width: w - TAPER_X * 2, depth: d - TAPER_Z * 2, shift: TOP_SHIFT }
}

const cache = new Map()

/**
 * Renvoie (et met en cache) la géométrie d'une keycap.
 * @param {number} w largeur de la base (unités)
 * @param {number} d profondeur de la base (unités)
 * @param {number} row index de rangée (profil)
 */
export function getKeycapGeometry(w, d, row) {
  const profile = ROW_PROFILES[Math.min(row, ROW_PROFILES.length - 1)]
  const key = `${w.toFixed(3)}|${d.toFixed(3)}|${row}`
  if (cache.has(key)) return cache.get(key)

  const { height, slope } = profile
  const top = topSize(w, d)
  const topY = (z) => height - z * slope // le dessus monte vers l'arrière si slope > 0

  // Anneaux de la base vers le sommet. Chaque anneau a le même nombre de points.
  const base = roundedRect(w, d, 0.07).map(([x, z]) => [x, 0, z])
  const shoulder = roundedRect(top.width + BEVEL * 2, top.depth + BEVEL * 2, 0.1).map(([x, z]) => [
    x,
    topY(z + TOP_SHIFT) - BEVEL,
    z + TOP_SHIFT,
  ])
  const topOutline = roundedRect(top.width, top.depth, 0.08)
  const topRings = []
  for (let k = TOP_RINGS; k >= 1; k--) {
    const s = k / TOP_RINGS
    topRings.push(
      topOutline.map(([x, z]) => {
        const px = x * s
        const pz = z * s + TOP_SHIFT
        return [px, topY(pz) - dishAt(px), pz]
      }),
    )
  }
  const rings = [base, shoulder, ...topRings]
  const centre = [0, topY(TOP_SHIFT) - dishAt(0), TOP_SHIFT]

  const positions = []
  const pushTri = (a, b, c) => positions.push(...a, ...b, ...c)

  // Flancs et dessus : bandes entre deux anneaux successifs.
  // Les anneaux tournent dans le sens horaire vu de dessus : l'ordre (bas, haut, haut suivant)
  // donne des faces orientées vers l'extérieur.
  for (let r = 0; r < rings.length - 1; r++) {
    const lower = rings[r]
    const upper = rings[r + 1]
    const n = lower.length
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      pushTri(lower[i], upper[i], upper[j])
      pushTri(lower[i], upper[j], lower[j])
    }
  }

  // Centre du dessus : éventail vers le plus petit anneau.
  const inner = rings[rings.length - 1]
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length
    pushTri(centre, inner[j], inner[i])
  }

  const raw = new BufferGeometry()
  raw.setAttribute('position', new Float32BufferAttribute(positions, 3))
  // Fusionner les sommets partagés pour des normales lissées (pas de facettes).
  const geometry = mergeVertices(raw)
  geometry.computeVertexNormals()
  raw.dispose()
  cache.set(key, geometry)
  return geometry
}
