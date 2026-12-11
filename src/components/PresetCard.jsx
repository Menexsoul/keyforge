import { useNavigate } from 'react-router'
import layouts from '../data/layouts.json'
import catalog from '../data/catalog.json'
import KeyboardThumb from './KeyboardThumb'
import { useConfig } from '../store/useConfig'
import { computePrice, formatPrice } from '../lib/price'
import { btnSecondary } from '../lib/ui'

/**
 * Carte d'un modèle prédéfini : vignette, fiche, prix, bouton « Personnaliser ».
 * headingLevel : 2 sur la page Claviers, 3 sous un titre de section (accueil).
 */
export default function PresetCard({ preset, headingLevel = 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const navigate = useNavigate()
  const applyPreset = useConfig((s) => s.applyPreset)
  const layout = layouts[preset.layoutId]
  const sw = catalog.switches.find((s) => s.id === preset.switchId)
  const caseMat = catalog.caseMaterials.find((m) => m.id === preset.caseMaterial)
  const capMat = catalog.keycapMaterials.find((m) => m.id === preset.keycapMaterial)
  const { total } = computePrice(preset)

  const customize = () => {
    applyPreset(preset)
    navigate('/configurateur')
  }

  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-surface p-4">
      <div className="grid aspect-[16/9] place-items-center rounded-md bg-bg p-4">
        <KeyboardThumb
          layoutId={preset.layoutId}
          caseColor={preset.caseColor}
          colors={preset.colors}
          className="max-h-full w-full"
        />
      </div>
      <div className="flex flex-1 flex-col p-2 pt-4">
        <p className="label text-molten">{preset.tagline}</p>
        <Heading className="mt-1 font-display text-xl font-semibold">{preset.name}</Heading>
        <p className="mt-2 text-sm text-ink-muted">{preset.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-ink-muted">
          <li className="rounded-sm border border-line px-2 py-1">{layout.name}</li>
          <li className="rounded-sm border border-line px-2 py-1">{caseMat.name}</li>
          <li className="rounded-sm border border-line px-2 py-1">{capMat.name}</li>
          <li className="rounded-sm border border-line px-2 py-1">{sw.name}</li>
        </ul>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6">
          <p className="font-mono text-lg font-semibold">{formatPrice(total)}</p>
          <button type="button" onClick={customize} className={btnSecondary}>
            Personnaliser <span className="sr-only">{preset.name}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
