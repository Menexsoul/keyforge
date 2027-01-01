import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { fitDistance } from '../src/components/three/framing.js'

/** Plus grande coordonnée à l'écran d'un coin de la boîte : 1 = bord de l'image. */
function farthestCorner(box, direction, { fov, aspect, margin }) {
  const center = box.getCenter(new Vector3())
  const camera = new PerspectiveCamera(fov, aspect, 0.1, 1000)
  const distance = fitDistance(box, direction, { fov, aspect, margin })
  camera.position.copy(center).addScaledVector(direction.clone().normalize(), distance)
  camera.lookAt(center)
  camera.updateMatrixWorld()
  let max = 0
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const p = new Vector3(x, y, z).project(camera)
        max = Math.max(max, Math.abs(p.x), Math.abs(p.y))
      }
  return max
}

test('le clavier tient dans l’image sous tous les angles, du 60 % au 100 %', () => {
  for (const width of [16, 23.5]) {
    const box = new Box3(new Vector3(-width / 2, -1.1, -3.6), new Vector3(width / 2, 0.9, 3.6))
    for (const aspect of [0.8, 1.5, 2.5])
      for (let turn = 0; turn < 360; turn += 15)
        for (const height of [0.2, 1, 5]) {
          const a = (turn * Math.PI) / 180
          const direction = new Vector3(Math.sin(a), height, Math.cos(a))
          const corner = farthestCorner(box, direction, { fov: 32, aspect, margin: 1.05 })
          assert.ok(corner < 1, `coupé : largeur ${width}, angle ${turn}°, bord à ${corner}`)
          assert.ok(corner > 0.9, `trop loin : largeur ${width}, angle ${turn}°, bord à ${corner}`)
        }
  }
})
