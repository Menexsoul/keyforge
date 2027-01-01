import { Link } from 'react-router'
import { btnPrimary } from '../lib/ui'
import { usePageMeta } from '../lib/usePageMeta'

const VALUES = [
  {
    title: 'Voir avant de choisir',
    text: 'Chaque option s’affiche aussitôt en 3D\u00a0: matière, couleur, format. Pas de surprise à la livraison.',
  },
  {
    title: 'Un prix transparent',
    text: 'Le total se met à jour à chaque clic, et son détail est toujours consultable.',
  },
  {
    title: 'Fait pour durer',
    text: 'Boîtiers en aluminium, keycaps PBT qui résistent à la brillance, switchs remplaçables.',
  },
]

const STACK = [
  ['React 19', 'Interface en composants, routage entre les pages'],
  ['Tailwind CSS 4', 'Mise en page et charte graphique (tokens de couleur, typographie)'],
  ['Three.js + React Three Fiber', 'Rendu 3D du clavier, généré touche par touche depuis un fichier JSON'],
  ['Zustand', 'État de la configuration partagé entre la 3D, le panneau et le prix'],
  ['Vite', 'Serveur de développement et build optimisé (configurateur chargé à la demande)'],
]

export default function About() {
  usePageMeta('a-propos')
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="label text-molten">À propos</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Un atelier de claviers, en ligne.
      </h1>
      <p className="mt-6 text-lg text-ink-muted">
        Un clavier mécanique se choisit comme un outil&nbsp;: à la main. KeyForge vous laisse composer le vôtre pièce
        par pièce et le voir prendre forme sous vos yeux, sans avoir à imaginer le résultat sur une fiche technique.
      </p>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-semibold">Ce qui nous guide</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-3">
          {VALUES.map((v) => (
            <li key={v.title} className="rounded-lg border border-line bg-surface p-6">
              <h3 className="font-display text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-semibold">Le projet</h2>
        <p className="mt-4 text-ink-muted">
          KeyForge est un projet fictif de site vitrine, en front-end uniquement, sans serveur. La marque, les produits
          et les prix sont fictifs&nbsp;; aucune commande n’est réellement passée.
        </p>
        <dl className="mt-8 divide-y divide-line rounded-lg border border-line">
          {STACK.map(([tech, role]) => (
            <div key={tech} className="grid gap-1 p-4 sm:grid-cols-[1fr_2fr] sm:gap-4">
              <dt className="font-mono text-sm font-semibold">{tech}</dt>
              <dd className="text-sm text-ink-muted">{role}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-16">
        <Link to="/configurateur" className={btnPrimary}>
          Essayer le configurateur
        </Link>
      </div>
    </div>
  )
}
