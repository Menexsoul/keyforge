/**
 * Transforme les rangées d'un layout JSON en touches positionnées.
 * Utilisé par la scène 3D (Keyboard.jsx) et par les vignettes SVG (KeyboardThumb.jsx).
 * Unités : 1 = une touche standard. x et z sont les centres des touches.
 */
export function buildKeys(layout) {
  const keys = []
  const rowGaps = layout.rowGaps ?? []
  const offset = layout.profileOffset ?? 0
  let z = 0
  let width = 0
  layout.rows.forEach((row, r) => {
    let x = 0
    row.forEach((key, i) => {
      x += key.x ?? 0 // espace vide avant la touche (blocs séparés)
      const w = key.w ?? 1
      const h = key.h ?? 1 // touche sur deux rangées (+ et Entrée du pavé)
      keys.push({
        id: `${r}-${i}`,
        label: key.l,
        zone: key.z ?? 'alpha',
        w,
        h,
        x: x + w / 2,
        z: z + h / 2,
        profile: r + offset,
      })
      x += w
    })
    width = Math.max(width, x)
    z += 1 + (rowGaps[r] ?? 0)
  })
  return { keys, width, depth: z }
}
