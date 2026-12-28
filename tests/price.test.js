// Lancer avec : npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import layouts from '../src/data/layouts.json' with { type: 'json' }
import presets from '../src/data/presets.json' with { type: 'json' }
import { computePrice, formatPrice } from '../src/lib/price.js'

const cents = (euros) => Math.round(euros * 100)
const preset = (id) => presets.find((p) => p.id === id)

// Totaux calculés à la main : base du format + boîtier + keycaps + touches × prix du switch
const EXPECTED = {
  'forge-classic': 129 + 60 + 35 + 33.6, // 84 × 0,40
  nordic: 99 + 0 + 35 + 33.55, // 61 × 0,55
  midnight: 139 + 60 + 35 + 30.45, // 87 × 0,35
  atelier: 159 + 60 + 35 + 41.6, // 104 × 0,40
  sauge: 129 + 0 + 0 + 46.2, // 84 × 0,55
  arcade: 99 + 60 + 0 + 27.45, // 61 × 0,45
}

test('chaque modèle a un total attendu', () => {
  assert.deepEqual(presets.map((p) => p.id).sort(), Object.keys(EXPECTED).sort())
})

for (const [id, total] of Object.entries(EXPECTED)) {
  test(`total du modèle ${id}`, () => {
    assert.equal(cents(computePrice(preset(id)).total), cents(total))
  })
}

test('le détail affiché correspond au total', () => {
  for (const p of presets) {
    const { lines, total } = computePrice(p)
    assert.equal(lines.length, 4)
    assert.equal(
      lines.reduce((sum, line) => sum + cents(line.amount), 0),
      cents(total),
    )
  }
})

test('chaque option change le prix du bon montant', () => {
  const base = preset('forge-classic')
  const change = (option) => cents(computePrice({ ...base, ...option }).total) - cents(computePrice(base).total)
  assert.equal(change({ caseMaterial: 'plastic' }), -6000)
  assert.equal(change({ keycapMaterial: 'abs' }), -3500)
  assert.equal(change({ switchId: 'spark' }), 420) // 84 × 0,05
  assert.equal(change({ layoutId: '100' }), 3800) // 30 € de base + 20 touches × 0,40
  assert.equal(change({ caseColor: '#1a1b1e' }), 0)
})

test('le nombre de touches facturé est celui du clavier dessiné', () => {
  for (const layout of Object.values(layouts)) assert.equal(layout.rows.flat().length, layout.keyCount, layout.name)
})

test('le prix est écrit au format français', () => {
  assert.equal(formatPrice(257.6).replace(/\s/g, ' '), '257,60 €')
})
