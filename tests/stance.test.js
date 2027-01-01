import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Box3, Matrix4, Vector3 } from 'three'
import { buildCaseGeometry } from '../src/components/three/keyboardMeshes.js'
import { CASE_BOTTOM, CASE_PADDING, CASE_TOP, TILT, getStance } from '../src/components/three/stance.js'
import { buildKeys } from '../src/lib/layoutKeys.js'

const layouts = JSON.parse(readFileSync(new URL('../src/data/layouts.json', import.meta.url)))

for (const layout of Object.values(layouts)) {
  test(`${layout.name} : l'avant touche le sol, l'arrière repose sur ses pieds`, () => {
    const { width, depth } = buildKeys(layout)
    const { ground, feet, halfWidth } = getStance(width, depth)
    const shell = buildCaseGeometry(width, depth, { padding: CASE_PADDING, bottom: CASE_BOTTOM, top: CASE_TOP })
    shell.applyMatrix4(new Matrix4().makeRotationX(TILT))
    const points = shell.attributes.position
    const lowest = { front: Infinity, back: Infinity }
    for (let i = 0; i < points.count; i++) {
      const side = points.getZ(i) > 0 ? 'front' : 'back'
      lowest[side] = Math.min(lowest[side], points.getY(i))
    }
    assert.ok(Math.abs(lowest.front - ground) < 0.002, `avant à ${lowest.front}, sol à ${ground}`)

    const box = new Box3().setFromBufferAttribute(points)
    for (const { position, size } of feet) {
      const foot = new Box3().setFromCenterAndSize(new Vector3(...position), new Vector3(...size))
      assert.ok(Math.abs(foot.min.y - ground) < 1e-9, 'le pied touche le sol')
      assert.ok(foot.max.y > lowest.back + 0.02, 'le pied rejoint le boîtier')
      assert.ok(foot.min.z > box.min.z && Math.abs(position[0]) + size[0] / 2 < halfWidth, 'le pied ne dépasse pas')
    }
  })
}
