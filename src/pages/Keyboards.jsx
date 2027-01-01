import { Link } from 'react-router'
import presets from '../data/presets.json'
import PresetCard from '../components/PresetCard'
import { btnPrimary } from '../lib/ui'
import { usePageMeta } from '../lib/usePageMeta'
import { useConfig } from '../store/useConfig'

export default function Keyboards() {
  usePageMeta('claviers')
  const reset = useConfig((s) => s.reset)
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <p className="label text-molten">Modèles</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Nos claviers</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">
        Six modèles composés par l’atelier. Choisissez-en un comme point de départ&nbsp;: chaque détail reste modifiable
        dans le configurateur.
      </p>

      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {presets.map((p) => (
          <li key={p.id}>
            <PresetCard preset={p} headingLevel={2} />
          </li>
        ))}
      </ul>

      <div className="mt-16 rounded-lg border border-line bg-surface p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">Aucun ne vous ressemble&nbsp;?</h2>
        <p className="mt-2 text-ink-muted">Partez d’une page blanche et composez le vôtre.</p>
        <Link to="/configurateur" onClick={reset} className={`${btnPrimary} mt-6`}>
          Configurer de zéro
        </Link>
      </div>
    </div>
  )
}
