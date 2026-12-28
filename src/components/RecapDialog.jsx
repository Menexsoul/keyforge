import { useEffect, useRef, useState } from 'react'
import catalog from '../data/catalog.json'
import KeyboardThumb from './KeyboardThumb'
import { computePrice, formatPrice } from '../lib/price'
import { saveConfig } from '../lib/savedConfig'
import { btnPrimary } from '../lib/ui'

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

/**
 * Récapitulatif final, dans une fenêtre <dialog> native : le navigateur y garde le focus,
 * la ferme avec Échap et rend le focus au bouton « Terminer ».
 */
export default function RecapDialog({ config, onClose }) {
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
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,34rem)] rounded-lg border border-line bg-surface text-ink backdrop:bg-black/70"
    >
      <div className="p-5 sm:p-8">
        <h2 id="titre-recap" tabIndex={-1} className="font-display text-2xl font-semibold sm:text-3xl">
          Votre clavier est prêt
        </h2>
        <KeyboardThumb
          layoutId={config.layoutId}
          caseColor={config.caseColor}
          colors={config.colors}
          className="mx-auto mt-5 max-h-[24svh] w-full"
        />
        <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-4 py-3">
              <dt>
                <span className="font-semibold">{line.label}</span>
                <span className="block text-ink-muted">{line.detail}</span>
                {details[line.label] && (
                  <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-ink-muted">{details[line.label]}</span>
                )}
              </dt>
              <dd className="font-mono">{line.amount ? formatPrice(line.amount) : 'Inclus'}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-baseline justify-between text-lg">
          Total <span className="font-mono text-2xl font-semibold text-molten">{formatPrice(total)}</span>
        </p>
        <p className="mt-4 text-sm text-ink-muted">
          {saved
            ? 'Ce clavier est enregistré dans ce navigateur : vous le retrouverez à votre prochaine visite.'
            : 'Votre navigateur bloque l’enregistrement : ce clavier sera perdu si vous fermez ou rechargez la page.'}{' '}
          KeyForge est une marque fictive, rien n’est commandé.
        </p>
        <button type="button" onClick={() => ref.current.close()} className={`${btnPrimary} mt-6 w-full`}>
          Revenir au configurateur
        </button>
      </div>
    </dialog>
  )
}
