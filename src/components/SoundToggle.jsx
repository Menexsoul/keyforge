import { btnSecondary } from '../lib/ui'
import { useConfig } from '../store/useConfig'

/**
 * Couper / remettre le son des switchs. aria-pressed : le lecteur d'écran annonce l'état.
 * withText : bouton avec libellé (accueil) ; le texte « Son activé » / « Son coupé » dit alors l'état à lui seul.
 */
export default function SoundToggle({ withText = false }) {
  const soundOn = useConfig((s) => s.soundOn)
  const toggleSound = useConfig((s) => s.toggleSound)
  return (
    <button
      type="button"
      aria-pressed={withText ? undefined : soundOn}
      aria-label={withText ? undefined : 'Son des switchs'}
      title={soundOn ? 'Couper le son des switchs' : 'Activer le son des switchs'}
      onClick={toggleSound}
      className={withText ? btnSecondary : 'grid size-11 place-items-center rounded-sm hover:bg-surface-raised'}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 9h3l5-4v14l-5-4H4z" />
        {soundOn ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9l5 6M21 9l-5 6" />}
      </svg>
      {withText && (soundOn ? 'Son activé' : 'Son coupé')}
    </button>
  )
}
