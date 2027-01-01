import KeyboardThumb from './KeyboardThumb'
import SoundToggle from './SoundToggle'
import { useConfig } from '../store/useConfig'

/**
 * Aperçu de repli, vu de dessus, quand la 3D ne peut pas s'afficher (WebGL absent ou désactivé).
 * Il suit la configuration : options, couleurs et prix restent utilisables.
 */
export default function FlatPreview() {
  const layoutId = useConfig((s) => s.layoutId)
  const caseColor = useConfig((s) => s.caseColor)
  const colors = useConfig((s) => s.colors)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
      <KeyboardThumb
        layoutId={layoutId}
        caseColor={caseColor}
        colors={colors}
        className="min-h-0 w-full max-w-3xl flex-initial"
      />
      <div className="flex items-center gap-2">
        <p role="status" className="max-w-md text-sm text-ink-muted">
          Votre navigateur ne peut pas afficher la 3D. Voici votre clavier vu de dessus&nbsp;: toutes les options
          restent disponibles.
        </p>
        <SoundToggle />
      </div>
    </div>
  )
}
