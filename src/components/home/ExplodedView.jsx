import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import catalog from '../../data/catalog.json'
import layouts from '../../data/layouts.json'
import presets from '../../data/presets.json'
import { asset } from '../../lib/asset'
import { computePrice, formatPrice } from '../../lib/price'
import { btnPrimary } from '../../lib/ui'
import { useConfig } from '../../store/useConfig'

// Le clavier démonté est le modèle signature : les images ont été rendues avec ses couleurs.
const MODEL = presets.find((p) => p.id === 'forge-classic')
const LAYOUT = layouts[MODEL.layoutId]

// Du bas vers le haut : la dernière image se pose sur les autres.
const LAYERS = [
  { id: 'boitier', label: 'Boîtier' },
  { id: 'plaque', label: 'Plaque' },
  { id: 'switchs', label: 'Switchs' },
  { id: 'keycaps', label: 'Keycaps' },
]

const optionPrice = (amount) => (amount ? `+${formatPrice(amount)}` : 'Inclus')

/** « Boîtier, aluminium anodisé » : pas de majuscule au milieu de la ligne. PBT et Forge Anvil gardent les leurs. */
const lineDetail = ({ label, detail }) => (label === 'Boîtier' ? detail[0].toLowerCase() + detail.slice(1) : detail)

const materialRows = (materials, selectedId) =>
  materials.map((m) => ({ id: m.id, name: m.name, price: optionPrice(m.price), selected: m.id === selectedId }))

const switchRows = catalog.switches
  .toSorted((a, b) => a.force - b.force)
  .map((s) => ({
    id: s.id,
    name: s.name,
    detail: `${formatPrice(s.pricePerKey)} pièce`,
    price: optionPrice(s.pricePerKey * LAYOUT.keyCount),
    selected: s.id === MODEL.switchId,
  }))

const layoutRows = Object.values(layouts)
  .toSorted((a, b) => a.keyCount - b.keyCount)
  .map((l) => ({
    id: l.id,
    name: l.name,
    detail: `${l.keyCount} touches`,
    price: formatPrice(l.basePrice),
    selected: l.id === MODEL.layoutId,
  }))

const STEPS = [
  {
    title: 'Les keycaps, sous vos doigts',
    text: 'Le PBT a du grain et résiste mieux à la brillance. L’ABS est plus lisse, avec des couleurs plus vives. Lettres, modificateurs et accents ont chacun leur teinte.',
    rows: materialRows(catalog.keycapMaterials, MODEL.keycapMaterial),
  },
  {
    title: 'Un switch sous chaque touche',
    text: `C’est lui qui donne la frappe et le bruit. Ce ${LAYOUT.name.replace(' ', '\u00a0')} en compte ${LAYOUT.keyCount}, tous du même modèle.`,
    rows: switchRows,
  },
  {
    title: 'La plaque donne le format',
    text: 'Elle tient les switchs à 19,05 mm l’un de l’autre. Plus elle a de trous, plus le clavier est large.',
    rows: layoutRows,
  },
  {
    title: 'Le boîtier porte le tout',
    text: 'L’aluminium est usiné dans la masse, lourd et stable. Le polycarbonate est plus léger, avec un son plus feutré.',
    rows: materialRows(catalog.caseMaterials, MODEL.caseMaterial),
  },
]

function Rows({ rows }) {
  return (
    <dl className="mt-6 border-t border-line text-sm">
      {rows.map((r) => (
        <div
          key={r.id}
          className={`flex items-baseline justify-between gap-4 border-b border-line py-3 ${r.selected ? '' : 'text-ink-muted'}`}
        >
          <dt>
            {r.selected && <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-[2px] bg-molten" />}
            <span className={r.selected ? 'font-semibold' : ''}>{r.name}</span>
            {r.detail && <span className="text-ink-muted">, {r.detail}</span>}
            {r.selected && <span className="sr-only"> (choisi sur ce modèle)</span>}
          </dt>
          <dd className="font-mono font-medium whitespace-nowrap">{r.price}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Numéro de l'étape en cours de lecture (0 : avant la première).
 * Une étape devient active quand elle franchit une ligne située aux deux tiers de l'écran.
 */
function useActiveStep(listRef) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const items = [...listRef.current.children]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target, boundingClientRect, rootBounds } of entries) {
          const n = items.indexOf(target) + 1
          if (isIntersecting) setStep(n)
          else if (n === 1 && boundingClientRect.top > rootBounds.top) setStep(0) // remonté au-dessus de la liste
        }
      },
      { rootMargin: '-65% 0px -35% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [listRef])
  return step
}

/**
 * Vue éclatée : le clavier se démonte couche par couche au défilement.
 * Ce sont quatre images superposées (plus le bord avant du boîtier), déplacées en CSS (style/home.css) : aucune 3D à charger.
 * Si l'appareil demande moins d'animations, tout est démonté d'emblée et rien ne bouge.
 */
export default function ExplodedView() {
  const listRef = useRef(null)
  const step = useActiveStep(listRef)
  const applyPreset = useConfig((s) => s.applyPreset)
  const { lines, total } = computePrice(MODEL)

  return (
    <section className="exploded mx-auto max-w-7xl px-4 sm:px-6">
      <h2 className="exploded-title font-display text-4xl font-bold tracking-tight text-balance lg:text-5xl">
        Quatre pièces, quatre choix
      </h2>

      <div
        className="exploded-scene"
        data-step={step}
        role="img"
        aria-label={`Clavier ${LAYOUT.name} démonté en quatre couches, de haut en bas : keycaps, switchs, plaque, boîtier`}
      >
        <div className="exploded-stack">
          {LAYERS.map((l) => (
            <div key={l.id} className="exploded-layer" data-layer={l.id}>
              <img src={asset(`imgs/accueil/${l.id}.webp`)} alt="" width="1468" height="612" loading="lazy" />
              <span className="font-mono text-xs font-medium">{l.label}</span>
            </div>
          ))}
          {/* Bord avant du boîtier : il cache le bas des pièces encore en place, comme sur un vrai clavier */}
          <div className="exploded-layer" data-layer="rebord">
            <img src={asset('imgs/accueil/rebord.webp')} alt="" width="1468" height="612" loading="lazy" />
          </div>
        </div>
      </div>

      <ol ref={listRef} className="exploded-steps">
        {STEPS.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p className="mt-4 max-w-md text-ink-muted">{s.text}</p>
            <Rows rows={s.rows} />
          </li>
        ))}
        <li>
          <h3>Le compte, pièce par pièce</h3>
          <Rows
            rows={lines.map((l) => ({
              id: l.label,
              name: l.label,
              detail: lineDetail(l),
              price: formatPrice(l.amount),
            }))}
          />
          <p className="mt-4 flex items-baseline justify-between text-2xl">
            Total <span className="font-mono font-semibold text-molten">{formatPrice(total)}</span>
          </p>
          <div className="mt-6">
            <Link to="/configurateur" onClick={() => applyPreset(MODEL)} className={btnPrimary}>
              Partir de ce clavier
            </Link>
          </div>
        </li>
      </ol>
    </section>
  )
}
