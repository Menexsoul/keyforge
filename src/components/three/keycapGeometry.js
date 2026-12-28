import { BufferGeometry, Float32BufferAttribute } from 'three'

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

const CORNER_SEGMENTS = 4 // points par coin arrondi
const TAPER_X = 0.135 // resserrement de chaque côté, de la base au dessus
const TAPER_Z = 0.13
const TOP_SHIFT = -0.04 // le dessus est légèrement décalé vers l'arrière
const BEVEL = 0.032 // arrondi entre les flancs et le dessus
const BEVEL_STEPS = 3
const DISH_DEPTH = 0.04
const TOP_RINGS = 5 // anneaux pour suivre la courbe de la cuvette
const EDGE_STEP = 0.34 // un point tous les 0,34 u sur les bords droits : la cuvette reste juste sur les touches larges

/** Points d'un rectangle arrondi (centré), dans le plan x/z. nx, nz : découpe des bords droits. */
function roundedRect(w, d, r, nx, nz) {
  const hw = w / 2
  const hd = d / 2
  const corners = [
    [hw - r, hd - r, 0, nx],
    [-hw + r, hd - r, Math.PI / 2, nz],
    [-hw + r, -hd + r, Math.PI, nx],
    [hw - r, -hd + r, Math.PI * 1.5, nz],
  ]
  const pts = []
  corners.forEach(([cx, cz, a0, n], c) => {
    for (let i = 0; i <= CORNER_SEGMENTS; i++) {
      const a = a0 + (i / CORNER_SEGMENTS) * (Math.PI / 2)
      pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)])
    }
    const [ax, az] = pts[pts.length - 1]
    const [nxC, nzC, a1] = corners[(c + 1) % 4]
    const bx = nxC + r * Math.cos(a1)
    const bz = nzC + r * Math.sin(a1)
    for (let i = 1; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n])
  })
  return pts
}

/** Creux du dessus : cylindre sur toute la largeur ; la barre d'espace est au contraire bombée. */
export function dishAt(x, z, w, d) {
  if (w > 4) return DISH_DEPTH * 0.7 * ((2 * (z - TOP_SHIFT)) / (d - TAPER_Z * 2)) ** 2
  const t = Math.min(1, Math.abs(x) / (w / 2 - TAPER_X))
  return DISH_DEPTH * (1 - t * t)
}

/** Dimensions du dessus d'une keycap, utiles pour placer la légende. */
export function topSize(w, d) {
  return { width: w - TAPER_X * 2, depth: d - TAPER_Z * 2, shift: TOP_SHIFT }
}

const GRAIN_REPEAT = 4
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
  const stepsX = Math.max(1, Math.round(top.width / EDGE_STEP))
  const stepsZ = Math.max(1, Math.round(top.depth / EDGE_STEP))
  const surface = (x, z) => height - z * slope - dishAt(x, z, w, d) // monte vers l'arrière si slope > 0
  const outline = (grow, r) =>
    roundedRect(top.width + grow * 2, top.depth + grow * 2, r, stepsX, stepsZ).map(([x, z]) => [x, z + TOP_SHIFT])

  // Anneaux de la base vers le sommet. Chaque anneau a le même nombre de points.
  const base = roundedRect(w, d, 0.06, stepsX, stepsZ).map(([x, z]) => [x, 0, z])
  const shoulder = outline(BEVEL, 0.1).map(([x, z]) => [x, surface(x, z) - BEVEL, z])
  const middle = base.map((b, i) => b.map((v, k) => v + (shoulder[i][k] - v) * 0.45))
  const bevel = []
  for (let k = 1; k <= BEVEL_STEPS; k++) {
    const a = (k / BEVEL_STEPS) * (Math.PI / 2)
    bevel.push(outline(BEVEL * Math.cos(a), 0.09).map(([x, z]) => [x, surface(x, z) - BEVEL * (1 - Math.sin(a)), z]))
  }
  // Le dessus se referme sur son axe (un segment pour une touche large), pas sur un point.
  const half = Math.min(top.width, top.depth) / 2
  const clamp = (v, m) => Math.max(-m, Math.min(m, v))
  const topRings = []
  for (let k = TOP_RINGS - 1; k >= 0; k--) {
    const s = k / TOP_RINGS
    topRings.push(
      outline(0, 0.09).map(([x, z]) => {
        const mx = clamp(x, top.width / 2 - half)
        const mz = TOP_SHIFT + clamp(z - TOP_SHIFT, top.depth / 2 - half)
        const px = mx + (x - mx) * s
        const pz = mz + (z - mz) * s
        return [px, surface(px, pz), pz]
      }),
    )
  }
  const rings = [base, middle, shoulder, ...bevel, ...topRings]

  // Bandes entre deux anneaux successifs. Les sommets sont partagés : les normales sont donc lissées.
  const n = base.length
  const index = []
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const a = r * n
      index.push(a + i, a + n + i, a + n + j, a + i, a + n + j, a + j)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(rings.flat(2), 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  // Dernier anneau, refermé sur l'axe : normale tirée de la formule du dessus
  const e = 0.01
  for (let i = 0; i < n; i++) {
    const [x, , z] = rings[rings.length - 1][i]
    const nx = (surface(x - e, z) - surface(x + e, z)) / (2 * e)
    const nz = (surface(x, z - e) - surface(x, z + e)) / (2 * e)
    const l = Math.hypot(nx, 1, nz)
    geometry.attributes.normal.setXYZ((rings.length - 1) * n + i, nx / l, 1 / l, nz / l)
  }

  // Repères du grain, et ombre du fond des interstices (multipliée à la couleur : aucun coût à l'affichage).
  const pos = geometry.attributes.position
  const uv = []
  const shade = []
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    uv.push((pos.getX(i) + y * 0.8) * GRAIN_REPEAT, (pos.getZ(i) + y * 0.8) * GRAIN_REPEAT)
    const t = Math.min(1, y / (height - 0.12))
    shade.push(0.3 + 0.7 * t ** 0.8)
  }
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.userData.shade = shade
  cache.set(key, geometry)
  return geometry
}
