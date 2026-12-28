import { useEffect } from 'react'
import pages from '../data/pages.json'

/** Un titre ne prend pas le focus de lui-même : tabindex -1 l'autorise par le code, sans l'ajouter à la touche Tab. */
export function focusHeading(selector = 'h1') {
  const heading = document.querySelector(selector)
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

let currentPath // page affichée ; vide à l'arrivée sur le site

/**
 * Titre et description propres à chaque page (accessibilité et SEO), quand on navigue dans le site.
 * Le focus passe sur le titre de la nouvelle page : un lecteur d'écran l'annonce, et Tab repart du bon endroit.
 * À l'ouverture directe d'une adresse, scripts/static-pages.js les a déjà écrits dans le HTML.
 */
export function usePageMeta(path) {
  useEffect(() => {
    const page = pages.find((p) => p.path === path)
    document.title = page?.title ?? 'Page introuvable — KeyForge'
    if (page) document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
    if (currentPath !== undefined && currentPath !== path) focusHeading()
    currentPath = path
  }, [path])
}
