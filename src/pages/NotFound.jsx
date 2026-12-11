import { Link } from 'react-router'
import { btnPrimary } from '../lib/ui'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('Page introuvable')
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-mono text-sm text-molten">Erreur 404</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Cette touche n’existe pas.</h1>
      <p className="mt-4 text-ink-muted">La page demandée est introuvable ou a été déplacée.</p>
      <Link to="/" className={`${btnPrimary} mt-8`}>
        Retour à l’accueil
      </Link>
    </div>
  )
}
