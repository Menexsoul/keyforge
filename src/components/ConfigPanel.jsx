import { useState } from 'react'
import layouts from '../data/layouts.json'
import catalog from '../data/catalog.json'
import { useConfig } from '../store/useConfig'
import { computePrice, formatPrice } from '../lib/price'
import { previewSwitch } from '../lib/switchSound'
import { btnPrimary } from '../lib/ui'
import RecapDialog from './RecapDialog'

// Ordre explicite : JS trie les clés numériques ("60", "75", "100") avant "tkl".
const FORMATS = ['60', '75', 'tkl', '100'].map((id) => layouts[id])

const ZONES = [
  { id: 'alpha', name: 'Lettres et chiffres' },
  { id: 'mod', name: 'Modificateurs' },
  { id: 'accent', name: 'Accents (Échap, Entrée)' },
]

const priceTag = (amount) => (amount > 0 ? `+${formatPrice(amount)}` : 'Inclus')

/**
 * Groupe de cartes à choix unique : de vrais boutons radio (balise native),
 * masqués visuellement ; la carte entière est leur <label>.
 * Le <label> est en position relative : sinon la case masquée (absolue) se place
 * par rapport à la page, et le navigateur fait défiler la page jusqu'à elle au clic.
 * Le groupe est nommé par sa légende visible, ou par le titre de section (labelledBy).
 */
function OptionCards({ name, legend, labelledBy, options, value, onChange, columns = 2, render }) {
  return (
    <fieldset aria-labelledby={legend ? undefined : labelledBy}>
      {legend && <legend className="mb-2 text-sm text-ink-muted">{legend}</legend>}
      <div className={`grid gap-2 ${columns === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {options.map((o) => (
          <label
            key={o.id}
            className="relative block cursor-pointer rounded-lg border border-line p-3 transition-colors duration-150 hover:bg-surface-raised has-checked:border-molten has-checked:bg-molten-soft has-checked:ring-1 has-checked:ring-molten has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-molten"
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={o.id === value}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            {render(o)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Nuancier : boutons radio natifs ; la couleur choisie est aussi écrite en toutes lettres.
 * Ordinateur : 9 pastilles par ligne. Mobile et tablette : carrés de 44 px pour le doigt, 5 par ligne
 * (6 pour les 6 couleurs du boîtier, 3 sur un écran de moins de 360 px).
 */
function Swatches({ name, legend, options, value, onChange }) {
  const selected = options.find((o) => o.hex === value)
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-ink-muted">
        {legend} <span className="text-ink">· {selected?.name ?? 'Personnalisée'}</span>
      </legend>
      <div
        className={`grid max-w-88 gap-2 lg:grid-cols-9 lg:gap-1.5 ${options.length === 6 ? 'grid-cols-[repeat(3,44px)] min-[360px]:grid-cols-[repeat(6,44px)] max-lg:gap-1.5' : 'grid-cols-[repeat(5,44px)]'}`}
      >
        {options.map((o) => (
          <label key={o.hex} title={o.name} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.hex}
              checked={o.hex === value}
              onChange={() => onChange(o.hex)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="block h-[44px] rounded-sm border lg:aspect-square lg:h-auto border-line-strong transition-shadow duration-150 hover:ring-1 hover:ring-ink-muted peer-checked:ring-2 peer-checked:ring-molten peer-checked:ring-offset-2 peer-checked:ring-offset-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-molten"
              style={{ backgroundColor: o.hex }}
            />
            <span className="sr-only">{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="space-y-3 lg:space-y-4">
      <h2 id={id} className="label text-ink-muted">
        {title}
      </h2>
      {children}
    </section>
  )
}

/**
 * Pied de panneau : prix toujours visible, détail dépliable et bouton « Terminer » (récapitulatif final).
 * Sur ordinateur il est hors de la zone qui défile ; sur mobile il reste collé en bas de l'écran.
 */
function PriceFooter({ config, captureRef }) {
  const [open, setOpen] = useState(false)
  const [recap, setRecap] = useState(null) // null : fermé ; sinon, la photo du clavier (ou son absence)
  const { lines, total } = computePrice(config)
  return (
    <div className="sticky bottom-0 rounded-b-lg border-t border-line bg-surface px-4 py-3 lg:static lg:px-6 lg:py-4">
      {open && (
        <dl id="detail-prix" className="mb-4 space-y-2 text-sm">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-4">
              <dt>
                {line.label} <span className="text-ink-muted">· {line.detail}</span>
              </dt>
              <dd className="font-mono">{formatPrice(line.amount)}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2">
            <span className="label text-ink-muted">Total</span>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="detail-prix"
              onClick={() => setOpen((v) => !v)}
              className="min-h-6 text-xs text-ink underline decoration-ink-muted underline-offset-4 hover:decoration-ink"
            >
              {open ? 'Masquer le détail' : 'Voir le détail'}
            </button>
          </p>
          <p className="font-mono text-2xl font-semibold text-molten" aria-live="polite">
            {formatPrice(total)}
          </p>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setRecap({ photo: captureRef.current?.() })}
          className={btnPrimary}
        >
          Terminer
        </button>
      </div>
      {recap && <RecapDialog config={config} photo={recap.photo} onClose={() => setRecap(null)} />}
    </div>
  )
}

export default function ConfigPanel({ captureRef }) {
  const config = useConfig()
  const { layoutId, caseMaterial, caseColor, keycapMaterial, colors, switchId } = config
  const layout = layouts[layoutId]

  return (
    <form
      aria-labelledby="titre-configurateur"
      onSubmit={(e) => e.preventDefault()}
      className="flex min-h-0 flex-col rounded-lg border border-line bg-surface"
    >
      <div className="flex flex-col gap-6 p-4 lg:min-h-0 lg:gap-8 lg:p-6 lg:flex-1 lg:overflow-y-auto">
        {/* Mobile : titre et format sur une seule ligne quand la place le permet */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 lg:block">
          <h1 id="titre-configurateur" className="font-display text-xl font-semibold tracking-tight lg:text-3xl">
            Forgez votre clavier
          </h1>
          <p className="font-mono text-xs text-ink-muted lg:mt-2 lg:text-sm">
            {layout.name} · {layout.keyCount} touches
          </p>
        </div>

        <Section id="titre-format" title="Format">
          <OptionCards
            name="format"
            labelledBy="titre-format"
            options={FORMATS}
            value={layoutId}
            onChange={config.setLayout}
            render={(f) => (
              <>
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-display text-lg font-semibold whitespace-nowrap">{f.name}</span>
                  <span className="font-mono text-xs text-ink-muted">{formatPrice(f.basePrice)}</span>
                </span>
                <span className="block font-mono text-xs text-ink-muted">{f.keyCount} touches</span>
                <span className="mt-1 block text-xs text-ink-muted">{f.description}</span>
              </>
            )}
          />
        </Section>

        <Section id="titre-boitier" title="Boîtier">
          <OptionCards
            name="materiau-boitier"
            legend="Matériau"
            options={catalog.caseMaterials}
            value={caseMaterial}
            onChange={config.setCaseMaterial}
            render={(m) => (
              <>
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-xs text-ink-muted">{m.description}</span>
                <span className="mt-1 block font-mono text-xs">{priceTag(m.price)}</span>
              </>
            )}
          />
          <Swatches
            name="couleur-boitier"
            legend="Couleur"
            options={catalog.caseColors}
            value={caseColor}
            onChange={config.setCaseColor}
          />
        </Section>

        <Section id="titre-keycaps" title="Keycaps">
          <OptionCards
            name="matiere-keycaps"
            legend="Matière"
            options={catalog.keycapMaterials}
            value={keycapMaterial}
            onChange={config.setKeycapMaterial}
            render={(m) => (
              <>
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-xs text-ink-muted">{m.description}</span>
                <span className="mt-1 block font-mono text-xs">{priceTag(m.price)}</span>
              </>
            )}
          />
          {ZONES.map((z) => (
            <Swatches
              key={z.id}
              name={`couleur-${z.id}`}
              legend={z.name}
              options={catalog.keycapColors}
              value={colors[z.id]}
              onChange={(hex) => config.setZoneColor(z.id, hex)}
            />
          ))}
        </Section>

        <Section id="titre-switchs" title="Switchs">
          <OptionCards
            name="switch"
            labelledBy="titre-switchs"
            options={catalog.switches}
            value={switchId}
            onChange={(id) => {
              config.setSwitch(id)
              if (config.soundOn) previewSwitch(id) // on entend le switch qu'on vient de choisir
            }}
            columns={1}
            render={(s) => (
              <span className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1 size-3 shrink-0 rounded-sm"
                  style={{ backgroundColor: s.color }}
                />
                <span className="flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold">
                      {s.name} <span className="font-normal text-ink-muted">· {s.type}</span>
                    </span>
                    <span className="font-mono text-xs">{formatPrice(s.pricePerKey)}/touche</span>
                  </span>
                  <span className="block font-mono text-xs text-ink-muted">
                    {s.force} g · {s.travel.toFixed(1).replace('.', ',')} mm
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted">{s.description}</span>
                </span>
              </span>
            )}
          />
        </Section>
      </div>

      <PriceFooter config={config} captureRef={captureRef} />
    </form>
  )
}
