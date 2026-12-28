import { useEffect } from 'react'
import pages from '../data/pages.json'

/**
 * Titre et description propres à chaque page (accessibilité et SEO), quand on navigue dans le site.
 * À l'ouverture directe d'une adresse, scripts/static-pages.js les a déjà écrits dans le HTML.
 */
export function usePageMeta(path) {
  useEffect(() => {
    const page = pages.find((p) => p.path === path)
    document.title = page?.title ?? 'Page introuvable — KeyForge'
    if (page) document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
  }, [path])
}
