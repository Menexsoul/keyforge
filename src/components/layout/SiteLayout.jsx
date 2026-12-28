import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { btnPrimary } from '../../lib/ui'
import { useTheme } from '../../store/useTheme'

const NAV = [
  { to: '/claviers', label: 'Claviers' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
]

// Page active : soulignée, pas seulement d'une autre couleur. NavLink ajoute aussi aria-current="page".
const navClass = ({ isActive }) =>
  `rounded-sm px-1 py-2 transition-colors duration-150 ${
    isActive ? 'text-ink underline decoration-molten decoration-2 underline-offset-8' : 'text-ink-muted hover:text-ink'
  }`
const navButtonClass = ({ isActive }) => `${btnPrimary} ${isActive ? 'underline decoration-2 underline-offset-4' : ''}`

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <img
        src={`${import.meta.env.BASE_URL}assets/logos/keyforge-mark.svg`}
        alt=""
        width="32"
        height="32"
        className="size-8"
      />
      <span className="font-display text-xl font-bold tracking-tight">KeyForge</span>
    </Link>
  )
}

/** Bouton clair / sombre : l'icône montre le thème vers lequel on bascule. */
function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const label = theme === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-11 place-items-center rounded-md border border-line text-ink-muted transition-colors duration-150 hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {theme === 'light' ? (
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)

  // Échap referme le menu mobile et rend le focus au bouton qui l'a ouvert.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  // Le menu mobile se referme dès qu'on choisit un lien.
  const closeOnLink = (e) => {
    if (e.target.closest('a')) setOpen(false)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <div className="flex items-center gap-3 sm:gap-6">
          <nav aria-label="Navigation principale" className="hidden text-sm md:block">
            <ul className="flex items-center gap-6">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className={navClass}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/configurateur" className={navButtonClass}>
                  Configurer
                </NavLink>
              </li>
            </ul>
          </nav>

          <ThemeToggle />

          <button
            ref={menuButton}
            type="button"
            className="grid size-11 place-items-center rounded-md border border-line md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navigation mobile"
          onClick={closeOnLink}
          className="border-t border-line px-4 pb-4 md:hidden"
        >
          <ul className="flex flex-col py-2 text-base">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={navClass}>
                  <span className="block py-1">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <NavLink to="/configurateur" className={(state) => `${navButtonClass(state)} w-full`}>
            Configurer mon clavier
          </NavLink>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-ink-muted">Claviers mécaniques sur mesure, forgés touche par touche.</p>
        </div>
        <div>
          <p className="label text-ink-muted">Explorer</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/configurateur" className="inline-block py-1 hover:text-molten">
                Configurateur
              </Link>
            </li>
            <li>
              <Link to="/claviers" className="inline-block py-1 hover:text-molten">
                Modèles
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="label text-ink-muted">KeyForge</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/a-propos" className="inline-block py-1 hover:text-molten">
                À propos
              </Link>
            </li>
            <li>
              <Link to="/contact" className="inline-block py-1 hover:text-molten">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/accessibilite" className="inline-block py-1 hover:text-molten">
                Accessibilité : partiellement conforme
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-ink-muted">
        Projet fictif de site vitrine — KeyForge est une marque fictive, aucune vente n’est réalisée.
      </p>
    </footer>
  )
}

/** Gabarit commun : lien d'évitement, en-tête, page, pied de page. */
export default function SiteLayout() {
  const { pathname } = useLocation()
  const isConfigurator = pathname.replace(/\/$/, '') === '/configurateur' // avec ou sans « / » final

  // Chaque nouvelle page s'ouvre en haut.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-full flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-molten focus:px-4 focus:py-2 focus:text-on-molten"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      {!isConfigurator && <Footer />}
    </div>
  )
}
