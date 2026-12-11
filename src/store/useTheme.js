import { create } from 'zustand'

/**
 * Thème clair / sombre.
 * Par défaut, le site suit le réglage de l'appareil (prefers-color-scheme) ;
 * un choix fait avec le bouton de l'en-tête est mémorisé et prend le dessus.
 * Le thème initial est posé par un script dans index.html, avant l'affichage, pour éviter un flash.
 */
const STORAGE_KEY = 'keyforge-theme'
const THEME_COLORS = { dark: '#0e0f11', light: '#f6f4f0' }
const systemQuery = window.matchMedia('(prefers-color-scheme: light)')

const systemTheme = () => (systemQuery.matches ? 'light' : 'dark')

function storedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // stockage bloqué (navigation privée stricte) : on suit l'appareil
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

export const useTheme = create((set, get) => ({
  theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  toggle: () => {
    const theme = get().theme === 'light' ? 'dark' : 'light'
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // choix non mémorisé, mais appliqué pour cette visite
    }
    applyTheme(theme)
    set({ theme })
  },
}))

// L'appareil change de thème (ex. passage automatique en sombre le soir) : on suit, sauf choix explicite.
systemQuery.addEventListener('change', () => {
  if (storedTheme()) return
  const theme = systemTheme()
  applyTheme(theme)
  useTheme.setState({ theme })
})
