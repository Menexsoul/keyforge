// Lancer avec : npm test
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import presets from '../src/data/presets.json' with { type: 'json' }
import { pickConfig, saveConfig, saveMessage } from '../src/lib/savedConfig.js'

const KEY = 'keyforge-config'
const preset = (id) => presets.find((p) => p.id === id)

/** Faux localStorage : celui du navigateur n'existe pas dans Node. */
let content
const working = {
  getItem: (key) => content.get(key) ?? null,
  setItem: (key, value) => content.set(key, String(value)),
}
const refused = () => {
  throw new Error('stockage refusé')
}
const useStorage = (storage) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...storage })

/** Un import avec une adresse différente recrée le store : c'est l'équivalent d'un rechargement de la page. */
let visit = 0
const openSite = async () => (await import(`../src/store/useConfig.js?visite=${++visit}`)).useConfig
const configOf = (store) => pickConfig(store.getState())
const DEFAULTS = pickConfig(preset('forge-classic')) // la configuration de départ est celle du modèle signature

beforeEach(() => {
  content = new Map()
  useStorage({ value: working })
})

test('première visite : configuration de départ', async () => {
  assert.deepEqual(configOf(await openSite()), DEFAULTS)
})

test('les choix survivent à un rechargement', async () => {
  const before = await openSite()
  before.getState().setLayout('tkl')
  before.getState().setCaseMaterial('plastic')
  before.getState().setCaseColor('#1f2a44')
  before.getState().setKeycapMaterial('abs')
  before.getState().setZoneColor('accent', '#8fd1b9')
  before.getState().setSwitch('ghost')
  assert.deepEqual(configOf(await openSite()), {
    layoutId: 'tkl',
    caseMaterial: 'plastic',
    caseColor: '#1f2a44',
    keycapMaterial: 'abs',
    colors: { ...DEFAULTS.colors, accent: '#8fd1b9' },
    switchId: 'ghost',
  })
})

test('choisir un modèle remplace la sauvegarde', async () => {
  const store = await openSite()
  store.getState().setSwitch('ghost')
  for (const p of presets) {
    store.getState().applyPreset(p)
    assert.deepEqual(configOf(await openSite()), pickConfig(p), p.name)
  }
})

test('« Configurer de zéro » remplace la sauvegarde', async () => {
  const store = await openSite()
  store.getState().applyPreset(preset('arcade'))
  store.getState().reset()
  assert.deepEqual(configOf(await openSite()), DEFAULTS)
})

test('sauvegarde illisible : configuration de départ, puis tout remarche', async () => {
  for (const text of ['', '{', 'null', '42', '"texte"', '[]', '{}', '{"colors":null}', '{"layoutId":"toString"}']) {
    content.set(KEY, text)
    const store = await openSite()
    assert.deepEqual(configOf(store), DEFAULTS, text)
    store.getState().setSwitch('spark')
    assert.equal((await openSite()).getState().switchId, 'spark', text)
  }
})

test('un choix disparu du catalogue est remplacé, les autres sont gardés', async () => {
  const saved = { ...pickConfig(preset('nordic')), switchId: 'ancien', colors: { alpha: '#123456', mod: '#1a1b1e' } }
  content.set(KEY, JSON.stringify(saved))
  assert.deepEqual(configOf(await openSite()), {
    ...pickConfig(preset('nordic')),
    switchId: DEFAULTS.switchId,
    colors: { ...DEFAULTS.colors, mod: '#1a1b1e' },
  })
})

test('stockage bloqué ou plein : le configurateur marche quand même', async () => {
  const cases = {
    'accès interdit': { get: refused },
    'lecture et écriture refusées': { value: { getItem: refused, setItem: refused } },
    'stockage plein': { value: { ...working, setItem: refused } },
    'stockage absent': { value: undefined },
  }
  for (const [name, storage] of Object.entries(cases)) {
    useStorage(storage)
    const store = await openSite()
    assert.deepEqual(configOf(store), DEFAULTS, name)
    store.getState().applyPreset(preset('sauge'))
    assert.deepEqual(configOf(store), pickConfig(preset('sauge')), name)
  }
})

test('le récapitulatif annonce « enregistré » seulement si la sauvegarde a réussi', () => {
  assert.equal(saveConfig(DEFAULTS), true)
  assert.match(saveMessage(true), /est enregistré dans ce navigateur/)

  const failures = {
    'accès interdit': { get: refused },
    'stockage plein': { value: { ...working, setItem: refused } },
    'écriture ignorée sans erreur': { value: { getItem: () => null, setItem: () => {} } },
    'stockage absent': { value: undefined },
  }
  for (const [name, storage] of Object.entries(failures)) {
    useStorage(storage)
    assert.equal(saveConfig(DEFAULTS), false, name)
  }
  assert.match(saveMessage(false), /n’a pas pu être enregistré/)
  assert.doesNotMatch(saveMessage(false), /est enregistré/)
})
