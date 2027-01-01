import { Vector3 } from 'three'

const UP = new Vector3(0, 1, 0)

/** Les 8 coins de la boîte, vus depuis `direction` : x vers la droite, y vers le haut, z vers la caméra. */
function cornersSeenFrom(box, direction) {
  const center = box.getCenter(new Vector3())
  const toCamera = direction.clone().normalize()
  const right = new Vector3().crossVectors(UP, toCamera).normalize()
  const up = new Vector3().crossVectors(toCamera, right)
  const corners = []
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const p = new Vector3(x, y, z).sub(center)
        corners.push({ x: p.dot(right), y: p.dot(up), z: p.dot(toCamera) })
      }
  return corners
}

/**
 * Distance la plus courte, depuis le centre de la boîte, où elle est visible en entier.
 * fov : angle vertical de la caméra, en degrés. margin : 1 = la boîte touche les bords de l'image.
 */
export function fitDistance(box, direction, { fov, aspect, margin = 1 }) {
  const tanY = Math.tan((fov * Math.PI) / 360) / margin
  const tanX = tanY * aspect
  return Math.max(
    ...cornersSeenFrom(box, direction).map((c) => c.z + Math.max(Math.abs(c.x) / tanX, Math.abs(c.y) / tanY)),
  )
}
