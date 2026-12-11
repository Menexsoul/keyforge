import { Link } from 'react-router'
import presets from '../data/presets.json'
import catalog from '../data/catalog.json'
import PresetCard from '../components/PresetCard'
import { btnPrimary, btnSecondary } from '../lib/ui'
import { usePageTitle } from '../lib/usePageTitle'
import { useTheme } from '../store/useTheme'

const STEPS = [
  {
    n: '01',
    title: 'Choisissez un format',
    text: '60 %, 75 %, TKL ou complet : de l’ultra-compact au pavé numérique.',
  },
  { n: '02', title: 'Habillez-le', text: 'Boîtier aluminium ou polycarbonate, keycaps PBT ou ABS, couleurs par zone.' },
  {
    n: '03',
    title: 'Choisissez la frappe',
    text: 'Linéaire, tactile, clicky ou silencieux : quatre switchs, quatre caractères.',
  },
]

const FACTS = [
  { value: '4', label: 'formats' },
  { value: '4', label: 'switchs' },
  { value: `${catalog.keycapColors.length}`, label: 'couleurs de keycaps' },
  { value: '3D', label: 'aperçu en temps réel' },
]

export default function Home() {
  usePageTitle(null)
  const theme = useTheme((s) => s.theme) // image d'accueil assortie au thème
  return (
    <>
      {/* Accroche */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[5fr_7fr] lg:py-24">
        <div>
          <p className="label text-molten">Claviers mécaniques sur mesure</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Forgez le clavier qui vous ressemble.
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-muted">
            Format, matières, couleurs et switchs : composez votre clavier et voyez-le prendre forme en 3D, prix affiché
            à chaque choix.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/configurateur" className={btnPrimary}>
              Configurer le mien
            </Link>
            <Link to="/claviers" className={btnSecondary}>
              Voir les modèles
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg mask-b-from-70%">
          <img
            src={`${import.meta.env.BASE_URL}assets/imgs/${theme === 'light' ? 'hero-keyboard-light' : 'hero-keyboard'}.webp`}
            alt="Clavier KeyForge 75 % en aluminium, keycaps crème et anthracite, touches Échap et Entrée orange"
            width="1243"
            height="624"
            fetchPriority="high"
            className="w-full scale-[1.3]"
          />
        </div>
      </section>

      {/* Chiffres clés */}
      <section aria-label="En bref" className="border-y border-line bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label}>
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-bold text-molten">{f.value}</span>
                <span className="text-sm text-ink-muted">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Étapes */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <p className="label text-molten">Comment ça marche</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">Trois étapes, un clavier unique</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-lg border border-line bg-surface p-6">
              <span className="font-mono text-sm text-molten">{s.n}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Modèles mis en avant */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-molten">Pour commencer</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">Nos modèles</h2>
          </div>
          <Link to="/claviers" className="inline-block py-1 text-sm font-semibold text-molten hover:underline">
            Tous les modèles →
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {presets.slice(0, 3).map((p) => (
            <li key={p.id}>
              <PresetCard preset={p} />
            </li>
          ))}
        </ul>
      </section>

      {/* Switchs */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="label text-molten">Le cœur du clavier</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">Quatre switchs, quatre sensations</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.switches.map((s) => (
              <li key={s.id} className="rounded-lg border border-line bg-bg p-6">
                <span aria-hidden="true" className="block size-4 rounded-sm" style={{ backgroundColor: s.color }} />
                <h3 className="mt-4 font-display text-lg font-semibold">{s.name}</h3>
                <p className="text-sm text-molten">{s.type}</p>
                <p className="mt-2 font-mono text-xs text-ink-muted">
                  {s.force} g · {s.travel.toFixed(1).replace('.', ',')} mm
                </p>
                <p className="mt-3 text-sm text-ink-muted">{s.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Appel à l'action */}
      <section className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Prêt à forger le vôtre ?</h2>
        <p className="mx-auto mt-4 max-w-md text-ink-muted">Partez de zéro ou d’un modèle : tout se modifie.</p>
        <Link to="/configurateur" className={`${btnPrimary} mt-8`}>
          Ouvrir le configurateur
        </Link>
      </section>
    </>
  )
}
