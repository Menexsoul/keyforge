import layouts from '../data/layouts.json' with { type: 'json' }
import catalog from '../data/catalog.json' with { type: 'json' }

const STORAGE_KEY = 'keyforge-config'

const hasId = (list) => (value) => list.some((item) => item.id === value)
const hasHex = (list) => (value) => list.some((item) => item.hex === value)

/** Valeurs acceptées pour chaque choix : celles du catalogue actuel. */
const VALID = {
  layoutId: (value) => Object.hasOwn(layouts, value),
  caseMaterial: hasId(catalog.caseMaterials),
  caseColor: hasHex(catalog.caseColors),
  keycapMaterial: hasId(catalog.keycapMaterials),
  switchId: hasId(catalog.switches),
}
const isKeycapColor = hasHex(catalog.keycapColors)

/** Garde seulement les choix du clavier (ni le son, ni les fonctions du store). */
export function pickConfig({ layoutId, caseMaterial, caseColor, keycapMaterial, colors, switchId }) {
  return { layoutId, caseMaterial, caseColor, keycapMaterial, colors: { ...colors }, switchId }
}

/**
 * Relit la configuration enregistrée dans le navigateur.
 * Chaque choix est vérifié : s'il est absent ou n'existe plus au catalogue, on prend celui de `defaults`.
 * Sauvegarde vide, illisible ou bloquée (navigation privée stricte) : on repart de `defaults`.
 */
export function loadConfig(defaults) {
  const config = pickConfig(defaults)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    for (const [field, isValid] of Object.entries(VALID)) if (isValid(saved[field])) config[field] = saved[field]
    for (const zone of Object.keys(config.colors))
      if (isKeycapColor(saved.colors?.[zone])) config.colors[zone] = saved.colors[zone]
  } catch {
    // rien à relire : on garde ce qui est déjà valide
  }
  return config
}

/** Enregistre la configuration. Renvoie false si le navigateur refuse (stockage bloqué ou plein). */
export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pickConfig(config)))
    return true
  } catch {
    return false
  }
}
