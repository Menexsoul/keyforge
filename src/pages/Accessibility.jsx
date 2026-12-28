import { usePageMeta } from '../lib/usePageMeta'

const TESTS = [
  [
    'Lighthouse (Chrome)',
    'Accessibilité, bonnes pratiques et SEO : 100 / 100 sur les pages Accueil, Claviers, Configurateur, À propos et Contact',
  ],
  [
    'Navigation au clavier seul',
    'Tous les choix du configurateur, les boutons de la vue 3D et le formulaire sont utilisables sans souris',
  ],
  ['Affichage', 'Largeurs de 360 à 1920 px, sans défilement horizontal'],
]

const KNOWN_LIMITS = [
  'Le rendu 3D est une image animée : un lecteur d’écran n’en perçoit que la description et le récapitulatif textuel de la configuration (format, matières, couleurs, prix).',
  'Aucun audit RGAA complet n’a été réalisé par un organisme externe : la conformité est déclarée « partielle ».',
]

export default function Accessibility() {
  usePageMeta('accessibilite')
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="label text-molten">Accessibilité</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Déclaration d’accessibilité</h1>
      <p className="mt-6 text-ink-muted">
        KeyForge s’engage à rendre son site accessible à tous, conformément au RGAA 4 (référentiel français fondé sur
        les WCAG) et à l’European Accessibility Act. Cette déclaration s’applique au site KeyForge, projet fictif de
        site vitrine.
      </p>

      <section aria-labelledby="etat" className="mt-12">
        <h2 id="etat" className="font-display text-2xl font-semibold">
          État de conformité
        </h2>
        <p className="mt-4">
          Le site est <strong>partiellement conforme</strong> au RGAA 4.1, en raison des limites listées ci-dessous.
        </p>
      </section>

      <section aria-labelledby="evaluation" className="mt-12">
        <h2 id="evaluation" className="font-display text-2xl font-semibold">
          Évaluation réalisée
        </h2>
        <p className="mt-4 text-ink-muted">Évaluation interne, le 11 décembre 2026, mise à jour le 28 décembre 2026.</p>
        <dl className="mt-6 divide-y divide-line rounded-lg border border-line">
          {TESTS.map(([tool, result]) => (
            <div key={tool} className="grid gap-1 p-4 sm:grid-cols-[1fr_2fr] sm:gap-4">
              <dt className="font-semibold">{tool}</dt>
              <dd className="text-sm text-ink-muted">{result}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="mesures" className="mt-12">
        <h2 id="mesures" className="font-display text-2xl font-semibold">
          Ce qui est mis en place
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-muted">
          <li>Structure HTML sémantique, titres sans saut de niveau, langue déclarée.</li>
          <li>Lien d’évitement « Aller au contenu » et indicateur de focus visible (2 px, contraste élevé).</li>
          <li>Choix du configurateur en boutons radio natifs, pilotables avec les flèches du clavier.</li>
          <li>Boutons pour tourner et zoomer la vue 3D, en alternative au glisser et au pincement.</li>
          <li>
            Couleurs choisies indiquées aussi en toutes lettres ; prix annoncé aux lecteurs d’écran à chaque changement.
          </li>
          <li>Formulaire de contact : chaque champ a son libellé, les erreurs sont reliées au champ concerné.</li>
          <li>Animations réduites si le système le demande (« réduire les animations »).</li>
          <li>Sons des switchs joués uniquement après une action de l’utilisateur, avec un bouton pour les couper.</li>
          <li>Thème clair ou sombre selon le réglage de l’appareil, modifiable avec le bouton de l’en-tête.</li>
        </ul>
      </section>

      <section aria-labelledby="limites" className="mt-12">
        <h2 id="limites" className="font-display text-2xl font-semibold">
          Limites connues
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-muted">
          {KNOWN_LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="signaler" className="mt-12">
        <h2 id="signaler" className="font-display text-2xl font-semibold">
          Signaler un problème
        </h2>
        <p className="mt-4 text-ink-muted">
          Si vous ne parvenez pas à accéder à un contenu ou à une fonction, signalez-le sur{' '}
          <a href="https://github.com/Menexsoul/keyforge/issues" className="text-molten underline">
            la page GitHub du projet
          </a>{' '}
          (un compte GitHub gratuit est nécessaire). Si vous n’obtenez pas de réponse satisfaisante, vous pouvez saisir
          le Défenseur des droits.
        </p>
      </section>
    </div>
  )
}
