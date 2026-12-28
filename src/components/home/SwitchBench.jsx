import catalog from '../../data/catalog.json'
import { asset } from '../../lib/asset'
import SoundToggle from '../SoundToggle'
import { useSwitchPress } from './useSwitchPress'

const SWITCHES = catalog.switches.toSorted((a, b) => a.force - b.force)
const mm = (n) => `${n.toFixed(1).replace('.', ',')}\u00a0mm`

const imageProps = { alt: '', width: 480, height: 480, loading: 'lazy', draggable: false }

function BenchSwitch({ sw }) {
  const { isDown, handlers } = useSwitchPress(sw.id)
  return (
    <li className="group relative pr-3 lg:pr-6">
      {/* Le bouton couvre toute la colonne : on peut appuyer sur l'image comme sur la fiche. */}
      <button
        type="button"
        aria-label={`Essayer le ${sw.name}`}
        className="bench-button absolute inset-0 z-1 cursor-pointer rounded-md"
        {...handlers}
      />
      <div className="relative mx-auto aspect-square max-w-75">
        <img src={asset('imgs/accueil/switch-corps.webp')} {...imageProps} className="absolute inset-0 size-full" />
        <img
          src={asset(`imgs/accueil/tige-${sw.id}.webp`)}
          {...imageProps}
          className={`absolute inset-0 size-full ${isDown ? 'invisible' : ''}`}
        />
        <img
          src={asset(`imgs/accueil/tige-${sw.id}-bas.webp`)}
          {...imageProps}
          className={`absolute inset-0 size-full ${isDown ? '' : 'invisible'}`}
        />
      </div>
      {/* Graduation : les switchs sont rangés du plus léger au plus ferme */}
      <div className="relative -mr-3 border-t border-line lg:-mr-6">
        <span
          aria-hidden="true"
          className={`absolute -top-px left-0 h-4 w-0.5 ${isDown ? 'bg-molten' : 'bg-ink-muted group-hover:bg-molten'}`}
        />
      </div>
      <p className="mt-5 font-mono text-3xl font-semibold lg:text-4xl">
        {sw.force}
        <span className="text-base font-medium text-ink-muted"> g</span>
      </p>
      <h3 className="mt-3 font-display text-lg font-semibold lg:text-xl">{sw.name}</h3>
      <p className="text-sm text-ink-muted">
        {sw.type}, course de {mm(sw.travel)}
      </p>
      <p className="mt-2 text-sm text-ink-muted">{sw.description}</p>
    </li>
  )
}

/** Banc d'essai : on appuie sur chaque switch pour le voir s'enfoncer et l'entendre. */
export default function SwitchBench() {
  return (
    <section className="mt-12 border-y border-line bg-surface lg:mt-24">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight lg:text-5xl">Appuyez, écoutez</h2>
            <p className="mt-4 max-w-lg text-ink-muted">
              Quatre switchs, du plus léger au plus ferme. Maintenez pour entendre l’appui, relâchez pour le retour.
            </p>
          </div>
          <SoundToggle withText />
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {SWITCHES.map((s) => (
            <BenchSwitch key={s.id} sw={s} />
          ))}
        </ul>
      </div>
    </section>
  )
}
