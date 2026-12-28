import { lazy, Suspense, useEffect, useState } from 'react'
import ErrorBoundary from '../components/ErrorBoundary'
import { btnPrimary } from '../lib/ui'
import { loadConfigurator } from '../lib/loadConfigurator'
import { focusHeading } from '../lib/usePageMeta'

function Loading() {
  return (
    <div role="status" className="grid h-[calc(100svh-4rem)] place-items-center text-ink-muted">
      <p className="font-mono text-sm">Chargement de l’atelier 3D…</p>
    </div>
  )
}

/** Le serveur répond-il ? `no-store` : on interroge le réseau, pas la copie gardée par le navigateur. */
async function isServerReachable() {
  try {
    return (await fetch(import.meta.env.BASE_URL, { cache: 'no-store' })).ok
  } catch {
    return false
  }
}

function LoadError({ onLoaded }) {
  const [status, setStatus] = useState('idle') // idle | loading | offline

  useEffect(() => focusHeading(), [])

  const retry = async () => {
    setStatus('loading')
    try {
      onLoaded(await loadConfigurator())
    } catch {
      // Le site répond mais le fichier reste introuvable : il a changé de nom (nouvelle version en ligne),
      // ou le navigateur a retenu l'échec. Recharger la page règle les deux cas.
      if (await isServerReachable()) window.location.reload()
      else setStatus('offline')
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Le configurateur n’a pas pu se charger</h1>
      <p role="status" className="mt-4 text-ink-muted">
        {status === 'offline'
          ? 'Toujours pas de connexion. Vérifiez votre réseau, puis réessayez.'
          : 'La connexion a peut-être été coupée pendant le téléchargement.'}
      </p>
      <button type="button" onClick={retry} disabled={status === 'loading'} className={`${btnPrimary} mt-8`}>
        {status === 'loading' ? 'Chargement…' : 'Réessayer'}
      </button>
    </div>
  )
}

/**
 * Charge le configurateur à la demande, et propose de réessayer en cas d'échec.
 * React.lazy garde un échec en mémoire : après un nouvel essai réussi, on crée donc un nouveau composant.
 */
export default function LazyConfigurator() {
  const [{ Page, attempt }, setState] = useState(() => ({ Page: lazy(loadConfigurator), attempt: 0 }))
  const onLoaded = (module) => setState((s) => ({ Page: module.default, attempt: s.attempt + 1 }))
  return (
    <ErrorBoundary key={attempt} fallback={<LoadError onLoaded={onLoaded} />}>
      <Suspense fallback={<Loading />}>
        <Page />
      </Suspense>
    </ErrorBoundary>
  )
}
