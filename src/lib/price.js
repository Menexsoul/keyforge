import layouts from '../data/layouts.json' with { type: 'json' }
import catalog from '../data/catalog.json' with { type: 'json' }

const byId = (list, id) => list.find((item) => item.id === id)

/**
 * Prix = base du format + boîtier + keycaps + nombre de touches × prix du switch.
 * Renvoie le détail ligne par ligne (pour le récapitulatif) et le total.
 */
export function computePrice(config) {
  const layout = layouts[config.layoutId]
  const caseMaterial = byId(catalog.caseMaterials, config.caseMaterial)
  const keycapMaterial = byId(catalog.keycapMaterials, config.keycapMaterial)
  const sw = byId(catalog.switches, config.switchId)

  const lines = [
    { label: `Format ${layout.name}`, detail: `${layout.keyCount} touches`, amount: layout.basePrice },
    { label: 'Boîtier', detail: caseMaterial.name, amount: caseMaterial.price },
    { label: 'Keycaps', detail: keycapMaterial.name, amount: keycapMaterial.price },
    {
      label: 'Switchs',
      detail: `${sw.name} × ${layout.keyCount}`,
      amount: Math.round(sw.pricePerKey * layout.keyCount * 100) / 100,
    },
  ]
  const total = lines.reduce((sum, line) => sum + line.amount, 0)
  return { lines, total }
}

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const formatPrice = (amount) => euros.format(amount)
