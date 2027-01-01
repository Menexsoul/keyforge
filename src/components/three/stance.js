// Position du clavier sur le sol. Dimensions en unités de touche (1u = une touche standard ≈ 19 mm).
export const CASE_PADDING = 0.45
export const CASE_BOTTOM = -0.85
export const CASE_TOP = 0.27 // le cadre cache le bas des touches
export const CASE_BEVEL = 0.055 // arête adoucie
export const TILT = 0.07 // inclinaison de frappe (radians)

const FOOT = { width: 1.1, depth: 0.2, inset: 1 } // inset : du bord du boîtier au milieu du pied
const INSIDE = 0.1 // le haut du pied entre dans le boîtier : aucun jour entre les deux

/** Hauteur et profondeur, dans la scène, d'un point du boîtier incliné. */
const tilted = (y, z) => ({
  y: y * Math.cos(TILT) - z * Math.sin(TILT),
  z: y * Math.sin(TILT) + z * Math.cos(TILT),
})

/**
 * Le clavier touche le sol par son arête avant ; l'arrière, plus haut, repose sur deux pieds.
 * width et depth : taille du bloc de touches.
 */
export function getStance(width, depth) {
  const halfWidth = width / 2 + CASE_PADDING
  const halfDepth = depth / 2 + CASE_PADDING
  const front = tilted(CASE_BOTTOM, halfDepth - CASE_BEVEL)
  const back = tilted(CASE_BOTTOM, -halfDepth + CASE_BEVEL)
  const foot = tilted(CASE_BOTTOM, -depth / 2 - CASE_PADDING / 2) // sous l'épaisseur du bord arrière
  const height = foot.y - front.y + INSIDE
  return {
    ground: front.y,
    halfWidth,
    front: front.z,
    back: back.z,
    feet: [-1, 1].map((side) => ({
      size: [FOOT.width, height, FOOT.depth],
      position: [side * (halfWidth - FOOT.inset), front.y + height / 2, foot.z],
    })),
  }
}
