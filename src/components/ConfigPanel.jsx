import { useState } from 'react'
import layouts from '../data/layouts.json'
import catalog from '../data/catalog.json'
import { useConfig } from '../store/useConfig'
import { computePrice, formatPrice } from '../lib/price'

// Ordre explicite : JS trie les clés numériques ("60", "75", "100") avant "tkl".
const FORMATS = ['60', '75', 'tkl', '100'].map((id) => layouts[id])

const ZONES = [
  { id: 'alpha', name: 'Lettres et chiffres' },
  { id: 'mod', name: 'Modificateurs' },
  { id: 'accent', name: 'Accents (Échap, Entrée)' },
]

const priceTag = (amount) => (amount > 0 ? `+${formatPrice(amount)}` : 'Inclus')

/** Groupe de cartes à choix unique (format, matériau, switch). */
function OptionCards({ label, options, value, onChange, columns = 2, render }) {
  return (
    <div role="radiogroup" aria-label={label} className={`grid gap-2 ${columns === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
      {options.map((o) => {
        const selected = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.id)}
            className={`rounded-lg border p-3 text-left transition-colors duration-150 ${
              selected ? 'border-molten bg-molten-soft outline outline-1 outline-molten' : 'border-line hover:bg-surface-raised'
            }`}
          >
            {render(o)}
          </button>
        )
      })}
    </div>
  )
}

function Swatches({ label, options, value, onChange }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm text-ink-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = o.hex === value
          return (
            <button
              key={o.hex}
              type="button"
              title={o.name}
              aria-label={o.name}
              aria-pressed={selected}
              onClick={() => onChange(o.hex)}
              className={`size-8 rounded-sm border border-line transition-shadow duration-150 ${
                selected ? 'ring-2 ring-molten ring-offset-2 ring-offset-surface' : 'hover:ring-1 hover:ring-ink-muted'
              }`}
              style={{ backgroundColor: o.hex }}
            />
          )
        })}
      </div>
    </fieldset>
  )
}

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="label text-ink-muted">{title}</h2>
      {children}
    </section>
  )
}

/** Pied de panneau : prix toujours visible + récapitulatif dépliable. */
function PriceFooter({ config }) {
  const [open, setOpen] = useState(false)
  const { lines, total } = computePrice(config)
  return (
    <div className="sticky bottom-0 -mx-6 -mb-6 border-t border-line bg-surface px-6 py-4">
      {open && (
        <dl id="recap" className="mb-4 space-y-2 text-sm">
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
          <p className="label text-ink-muted">Total</p>
          <p className="font-mono text-2xl font-semibold text-molten" aria-live="polite">
            {formatPrice(total)}
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="recap"
          onClick={() => setOpen((v) => !v)}
          className="h-11 rounded-md border border-line px-4 text-sm hover:bg-surface-raised"
        >
          {open ? 'Masquer le détail' : 'Voir le détail'}
        </button>
      </div>
    </div>
  )
}

export default function ConfigPanel() {
  const config = useConfig()
  const { layoutId, caseMaterial, caseColor, keycapMaterial, colors, switchId } = config
  const layout = layouts[layoutId]

  return (
    <aside className="flex min-h-0 flex-col gap-8 rounded-lg lg:overflow-y-auto border border-line bg-surface p-6">
      <div>
        <p className="label text-molten">Configurateur</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Forgez votre clavier</h1>
        <p className="mt-2 font-mono text-sm text-ink-muted">
          {layout.name} · {layout.keyCount} touches
        </p>
      </div>

      <Section title="Format">
        <OptionCards
          label="Format du clavier"
          options={FORMATS}
          value={layoutId}
          onChange={config.setLayout}
          render={(f) => (
            <>
              <span className="flex items-baseline justify-between">
                <span className="font-display text-lg font-semibold">{f.name}</span>
                <span className="font-mono text-xs text-ink-muted">{formatPrice(f.basePrice)}</span>
              </span>
              <span className="block font-mono text-xs text-ink-muted">{f.keyCount} touches</span>
              <span className="mt-1 block text-xs text-ink-muted">{f.description}</span>
            </>
          )}
        />
      </Section>

      <Section title="Boîtier">
        <OptionCards
          label="Matériau du boîtier"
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
        <Swatches label="Couleur" options={catalog.caseColors} value={caseColor} onChange={config.setCaseColor} />
      </Section>

      <Section title="Keycaps">
        <OptionCards
          label="Matière des keycaps"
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
            label={z.name}
            options={catalog.keycapColors}
            value={colors[z.id]}
            onChange={(hex) => config.setZoneColor(z.id, hex)}
          />
        ))}
      </Section>

      <Section title="Switchs">
        <OptionCards
          label="Switchs"
          options={catalog.switches}
          value={switchId}
          onChange={config.setSwitch}
          columns={1}
          render={(s) => (
            <span className="flex gap-3">
              <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} />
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

      <PriceFooter config={config} />
    </aside>
  )
}
