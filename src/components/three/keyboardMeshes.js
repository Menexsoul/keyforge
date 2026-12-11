import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ROW_PROFILES, dishAt, getKeycapGeometry, topSize } from './keycapGeometry'

/**
 * Optimisation du rendu : au lieu d'un objet 3D par keycap et par légende
 * (plus de 300 « draw calls » pour un 100 %), toutes les keycaps sont fusionnées
 * en UNE géométrie et toutes les légendes en UNE autre.
 * La couleur est portée par chaque sommet : changer une couleur ne reconstruit rien,
 * on repeint seulement l'attribut `color`.
 */

export const GAP = 0.06 // jeu entre deux keycaps
export const PLATE_Y = 0.12 // hauteur de la plaque sur laquelle reposent les keycaps

/** Ajoute un attribut couleur vide et retient quelle plage de sommets appartient à quelle zone. */
function withColorRanges(geometry, ranges, vertexCount) {
  geometry.setAttribute('color', new Float32BufferAttribute(new Float32Array(vertexCount * 3), 3))
  geometry.userData.ranges = ranges
  return geometry
}

/** Repeint les sommets de chaque zone (alpha, mod, accent). */
export function paintZones(geometry, colorOfZone) {
  const attr = geometry.attributes.color
  const c = new Color()
  for (const { zone, start, count } of geometry.userData.ranges) {
    c.set(colorOfZone(zone)) // hex sRGB -> espace linéaire de three.js
    for (let i = start; i < start + count; i++) attr.setXYZ(i, c.r, c.g, c.b)
  }
  attr.needsUpdate = true
}

/**
 * Enfonce (dy < 0) ou relève une seule touche : on déplace ses sommets, sans rien reconstruire.
 * Les plages de sommets de chaque touche sont retenues à la construction (`key` = index de la touche).
 */
export function offsetKey(geometry, keyIndex, dy) {
  const position = geometry.attributes.position
  for (const { key, start, count } of geometry.userData.ranges) {
    if (key !== keyIndex) continue
    for (let i = start; i < start + count; i++) position.setY(i, position.getY(i) + dy)
  }
  position.needsUpdate = true
}

/** Index de la touche à laquelle appartient un sommet (clic sur une keycap). */
export function keyOfVertex(geometry, vertex) {
  return geometry.userData.ranges.find((r) => vertex >= r.start && vertex < r.start + r.count)?.key ?? -1
}

/** Toutes les keycaps du layout en une seule géométrie. */
export function buildCapsGeometry(keys, width, depth) {
  const parts = []
  const ranges = []
  let offset = 0
  keys.forEach((k, key) => {
    const g = getKeycapGeometry(k.w - GAP, k.h - GAP, k.profile).clone()
    g.translate(k.x - width / 2, PLATE_Y, k.z - depth / 2)
    const count = g.attributes.position.count
    ranges.push({ zone: k.zone, key, start: offset, count })
    offset += count
    parts.push(g)
  })
  const merged = mergeGeometries(parts)
  parts.forEach((g) => g.dispose())
  return withColorRanges(merged, ranges, offset)
}

/* ---------------------------------------------------------------------------
   Légendes : un atlas (une image) où chaque légende est dessinée une fois,
   avec la police du site. Chaque touche affiche sa case de l'atlas.
   --------------------------------------------------------------------------- */

const CELL_W = 160 // pixels d'une case de l'atlas
const CELL_H = 96
const COLS = 12
const LEGEND_W = 0.62 // taille de la zone de légende sur la keycap (unités)
const LEGEND_D = LEGEND_W * (CELL_H / CELL_W)
const PX = CELL_W / LEGEND_W // pixels par unité
const SEG_X = 8 // subdivisions : la légende épouse la cuvette
const SEG_Z = 2
const FONT = '"Inter", system-ui, sans-serif'

export const ARROWS = { '↑': 0, '→': Math.PI / 2, '↓': Math.PI, '←': -Math.PI / 2 }

function drawArrow(ctx, cx, cy, angle) {
  const s = PX * 0.11 // même taille que les anciennes flèches 3D
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, -s)
  ctx.lineTo(-0.68 * s, -0.18 * s)
  ctx.lineTo(-0.2 * s, -0.18 * s)
  ctx.lineTo(-0.2 * s, 0.9 * s)
  ctx.lineTo(0.2 * s, 0.9 * s)
  ctx.lineTo(0.2 * s, -0.18 * s)
  ctx.lineTo(0.68 * s, -0.18 * s)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/**
 * Crée l'atlas des légendes. L'image est en niveaux de gris (blanc = encre)
 * et sert de masque de transparence : la couleur vient des sommets.
 */
export function buildLegendAtlas(labels, onRedraw = () => {}) {
  const cells = new Map(labels.map((l, i) => [l, i]))
  const rows = Math.max(1, Math.ceil(labels.length / COLS))
  const canvas = document.createElement('canvas')
  canvas.width = CELL_W * COLS
  canvas.height = CELL_H * rows
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 8 // net même vu de biais

  const draw = () => {
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#fff'
    ctx.textBaseline = 'top'
    labels.forEach((label, i) => {
      const x0 = (i % COLS) * CELL_W
      const y0 = Math.floor(i / COLS) * CELL_H
      if (label in ARROWS) {
        drawArrow(ctx, x0 + CELL_W / 2, y0 + CELL_H / 2, ARROWS[label])
        return
      }
      let size = (label.length > 3 ? 0.12 : 0.19) * PX
      ctx.font = `600 ${size}px ${FONT}`
      const room = CELL_W - 8
      const measured = ctx.measureText(label).width
      if (measured > room) {
        size *= room / measured
        ctx.font = `600 ${size}px ${FONT}`
      }
      ctx.fillText(label, x0 + 2, y0 + 2)
    })
    texture.needsUpdate = true
    onRedraw()
  }
  draw()
  // La police web peut arriver après le premier dessin : on redessine alors.
  document.fonts?.load(`600 40px ${FONT}`).then(draw, () => {})

  return { texture, cells, cols: COLS, rows }
}

/** Toutes les légendes du layout en une seule géométrie, posée sur le dessus des keycaps. */
export function buildLegendsGeometry(keys, width, depth, atlas) {
  const positions = []
  const uvs = []
  const indices = []
  const ranges = []
  const atlasW = atlas.cols * CELL_W
  const atlasH = atlas.rows * CELL_H

  keys.forEach((k, key) => {
    if (!k.label) return
    const capW = k.w - GAP
    const capD = k.h - GAP
    const { height, slope } = ROW_PROFILES[Math.min(k.profile, ROW_PROFILES.length - 1)]
    const top = topSize(capW, capD)
    const isArrow = k.label in ARROWS

    // Flèches centrées ; autres légendes en haut à gauche.
    const x0 = isArrow ? -LEGEND_W / 2 : -top.width / 2 + 0.07
    const z0 = isArrow ? top.shift - LEGEND_D / 2 : top.shift - top.depth / 2 + 0.07

    const cell = atlas.cells.get(k.label)
    const u0 = ((cell % atlas.cols) * CELL_W) / atlasW
    const v0 = (Math.floor(cell / atlas.cols) * CELL_H) / atlasH

    const first = positions.length / 3
    for (let j = 0; j <= SEG_Z; j++) {
      for (let i = 0; i <= SEG_X; i++) {
        const fx = i / SEG_X
        const fz = j / SEG_Z
        const x = x0 + fx * LEGEND_W
        const z = z0 + fz * LEGEND_D
        // Même formule que le dessus de la keycap : hauteur, inclinaison, cuvette.
        const y = height - z * slope - dishAt(x) + 0.004
        positions.push(x + k.x - width / 2, y + PLATE_Y, z + k.z - depth / 2)
        uvs.push(u0 + (fx * CELL_W) / atlasW, 1 - v0 - (fz * CELL_H) / atlasH)
      }
    }
    for (let j = 0; j < SEG_Z; j++) {
      for (let i = 0; i < SEG_X; i++) {
        const a = first + j * (SEG_X + 1) + i
        const b = a + SEG_X + 1
        indices.push(a, b, a + 1, a + 1, b, b + 1) // faces tournées vers le haut
      }
    }
    const count = (SEG_X + 1) * (SEG_Z + 1)
    ranges.push({ zone: k.zone, key, start: first, count })
  })

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return withColorRanges(geometry, ranges, positions.length / 3)
}
