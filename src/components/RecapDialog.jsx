import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import catalog from '../data/catalog.json'
import layouts from '../data/layouts.json'
import KeyboardThumb from './KeyboardThumb'
import { computePrice, formatPrice } from '../lib/price'
import { saveConfig, saveMessage } from '../lib/savedConfig'
import { btnPrimary, btnSecondary } from '../lib/ui'

const findName = (list, key, value) => list.find((item) => item[key] === value).name

function Color({ hex, name }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-3 rounded-[3px] border border-line-strong"
        style={{ backgroundColor: hex }}
      />
      {name}
    </span>
  )
}

/** Précisions affichées sous chaque ligne de prix, dans l'ordre de computePrice. */
function getDetails(config) {
  const { colors } = config
  const sw = catalog.switches.find((s) => s.id === config.switchId)
  const zone = (id) => <Color hex={colors[id]} name={findName(catalog.keycapColors, 'hex', colors[id])} />
  return {
    Boîtier: <Color hex={config.caseColor} name={findName(catalog.caseColors, 'hex', config.caseColor)} />,
    Keycaps: (
      <>
        {zone('alpha')} {zone('mod')} {zone('accent')}
      </>
    ),
    Switchs: `${sw.type}, ${sw.force} g`,
  }
}

/** Photo du clavier en 3D ; à défaut (3D absente, image refusée), le dessin vu de dessus. */
function Picture({ photo, config }) {
  const [failed, setFailed] = useState(false)
  if (!photo || failed)
    return (
      <KeyboardThumb
        layoutId={config.layoutId}
        caseColor={config.caseColor}
        colors={config.colors}
        className="max-h-[20svh] w-full lg:max-h-none"
      />
    )
  return (
    <img
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt={`Votre clavier ${layouts[config.layoutId].name} en 3D`}
      onError={() => setFailed(true)}
      className="max-h-[20svh] w-full object-contain lg:max-h-none"
    />
  )
}

/**
 * Récapitulatif final, dans une fenêtre <dialog> native : le navigateur y garde le focus,
 * la ferme avec Échap et rend le focus au bouton « Terminer ».
 * Ordinateur : l'image à gauche, le détail à droite. Mobile : l'un sous l'autre.
 */
export default function RecapDialog({ config, photo, onClose }) {
  const ref = useRef(null)
  const [saved] = useState(() => saveConfig(config)) // déjà fait à chaque choix : on vérifie que ça a marché
  const { lines, total } = computePrice(config)
  const details = getDetails(config)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('h2').focus() // sinon Firefox va au bouton du bas, et la fenêtre s'ouvre déjà défilée
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="titre-recap"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()} // clic sur le fond
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,34rem)] rounded-lg border border-line bg-surface text-ink backdrop:bg-black/70 lg:w-[min(100%-2rem,68rem)]"
    >
      <div className="grid gap-3 p-4 sm:gap-4 sm:p-8 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="titre-recap" tabIndex={-1} className="font-display text-2xl font-semibold sm:text-3xl">
            Votre clavier est prêt
          </h2>
          <div className="grid flex-1 place-items-center">
            <Picture photo={photo} config={config} />
          </div>
        </div>
        <div>
          <dl className="divide-y divide-line border-y border-line text-sm">
            {lines.map((line) => (
              <div key={line.label} className="flex justify-between gap-4 py-2 sm:py-2.5">
                <dt>
                  <span className="font-semibold">{line.label}</span>{' '}
                  <span className="text-ink-muted">· {line.detail}</span>
                  {details[line.label] && (
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-ink-muted">{details[line.label]}</span>
                  )}
                </dt>
                <dd className="font-mono whitespace-nowrap">{line.amount ? formatPrice(line.amount) : 'Inclus'}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 flex items-baseline justify-between text-lg">
            Total <span className="font-mono text-2xl font-semibold text-molten">{formatPrice(total)}</span>
          </p>
          <p className="mt-3 text-sm text-ink-muted">
            {saveMessage(saved)} KeyForge est une marque fictive, rien n’est commandé.
          </p>
          <div className="mt-4 grid gap-2 sm:max-lg:grid-cols-2">
            <button type="button" onClick={() => ref.current.close()} className={btnPrimary}>
              Revenir au configurateur
            </button>
            <Link to="/claviers" className={btnSecondary}>
              Voir les autres modèles
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  )
}
