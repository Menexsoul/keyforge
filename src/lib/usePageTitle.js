import { useEffect } from 'react'

/** Titre de l'onglet propre à chaque page (accessibilité et SEO). */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — KeyForge` : 'KeyForge — Claviers mécaniques sur mesure'
  }, [title])
}
