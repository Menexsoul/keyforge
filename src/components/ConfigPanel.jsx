import layouts from '../data/layouts.json'
import { useConfig } from '../store/useConfig'

// Ordre explicite : JS trie les clés numériques ("60", "75", "100") avant "tkl".
const FORMATS = ['60', '75', 'tkl', '100'].map((id) => layouts[id])

const CASE_COLORS = [
  { name: 'Acier', hex: '#3a3f47' },
  { name: 'Argent', hex: '#c9ccd1' },
  { name: 'Noir', hex: '#1a1b1e' },
  { name: 'Bleu nuit', hex: '#1f2a44' },
  { name: 'Sauge', hex: '#7d8f7a' },
  { name: 'Sable', hex: '#d8cbb3' },
]

const KEYCAP_COLORS = [
  { name: 'Crème', hex: '#e8e4dc' },
  { name: 'Blanc', hex: '#f5f5f2' },
  { name: 'Gris clair', hex: '#9a9ca0' },
  { name: 'Anthracite', hex: '#3a3f47' },
  { name: 'Noir', hex: '#1a1b1e' },
  { name: 'Molten', hex: '#ff5a1f' },
  { name: 'Menthe', hex: '#8fd1b9' },
  { name: 'Lavande', hex: '#b9a6e0' },
  { name: 'Moutarde', hex: '#e2b13c' },
]

const ZONES = [
  { id: 'alpha', name: 'Lettres et chiffres' },
  { id: 'mod', name: 'Modificateurs' },
  { id: 'accent', name: 'Accents (Échap, Entrée)' },
]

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

function FormatPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Format du clavier" className="grid grid-cols-2 gap-2">
      {FORMATS.map((f) => {
        const selected = f.id === value
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(f.id)}
            className={`rounded-lg border p-3 text-left transition-colors duration-150 ${
              selected ? 'border-2 border-molten bg-molten-soft' : 'border-line hover:bg-surface-raised'
            }`}
          >
            <span className="block font-display text-lg font-semibold">{f.name}</span>
            <span className="block font-mono text-xs text-ink-muted">{f.keyCount} touches</span>
            <span className="mt-1 block text-xs text-ink-muted">{f.description}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function ConfigPanel() {
  const layoutId = useConfig((s) => s.layoutId)
  const caseColor = useConfig((s) => s.caseColor)
  const colors = useConfig((s) => s.colors)
  const setLayout = useConfig((s) => s.setLayout)
  const setCaseColor = useConfig((s) => s.setCaseColor)
  const setZoneColor = useConfig((s) => s.setZoneColor)
  const layout = layouts[layoutId]

  return (
    <aside className="flex flex-col gap-8 overflow-y-auto rounded-lg border border-line bg-surface p-6">
      <div>
        <p className="label text-molten">Configurateur</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Forgez votre clavier</h1>
        <p className="mt-2 font-mono text-sm text-ink-muted">
          {layout.name} · {layout.keyCount} touches
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="label text-ink-muted">Format</h2>
        <FormatPicker value={layoutId} onChange={setLayout} />
      </section>

      <section className="space-y-4">
        <h2 className="label text-ink-muted">Boîtier</h2>
        <Swatches label="Couleur de l'aluminium" options={CASE_COLORS} value={caseColor} onChange={setCaseColor} />
      </section>

      <section className="space-y-4">
        <h2 className="label text-ink-muted">Keycaps</h2>
        {ZONES.map((z) => (
          <Swatches
            key={z.id}
            label={z.name}
            options={KEYCAP_COLORS}
            value={colors[z.id]}
            onChange={(hex) => setZoneColor(z.id, hex)}
          />
        ))}
      </section>
    </aside>
  )
}
