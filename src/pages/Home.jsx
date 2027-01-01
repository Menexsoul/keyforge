import { Link } from 'react-router'
import presets from '../data/presets.json'
import ExplodedView from '../components/home/ExplodedView'
import SwitchBench from '../components/home/SwitchBench'
import KeyboardThumb from '../components/KeyboardThumb'
import { asset } from '../lib/asset'
import { computePrice, formatPrice } from '../lib/price'
import { btnPrimary, btnSecondary } from '../lib/ui'
import { usePageMeta } from '../lib/usePageMeta'
import { useConfig } from '../store/useConfig'

function Hero() {
  return (
    <section className="hero">
      <div className="relative z-1 mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:pt-[clamp(2.5rem,8svh,5rem)]">
        <h1 className="max-w-[13em] font-display text-[2.625rem] leading-[1.08] font-bold tracking-tight text-balance lg:text-7xl lg:leading-[1.05]">
          Montez votre clavier, du boîtier aux keycaps
        </h1>
        <p className="mt-4 max-w-lg text-lg text-ink-muted lg:mt-6 lg:max-w-2xl">
          Choisissez les keycaps (les touches), les switchs (le mécanisme sous chaque touche), le format et le
          boîtier&nbsp;: tout se voit en 3D, et le prix suit.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
          <Link to="/configurateur" className={btnPrimary}>
            Créer mon clavier
          </Link>
          <Link to="/claviers" className={btnSecondary}>
            Voir les modèles
          </Link>
        </div>
      </div>
      {/* Fond transparent : la même image sert aux deux thèmes. Préchargée dans index.html. */}
      <picture className="hero-image">
        <source media="(width < 62rem)" srcSet={asset('imgs/accueil/hero-mobile.webp')} width="1080" height="1080" />
        <img
          src={asset('imgs/accueil/hero.webp')}
          alt="Clavier 75 % crème et anthracite. La touche Entrée orange est retirée et posée à côté : on voit le switch ambré dessous."
          width="2700"
          height="1300"
          fetchPriority="high"
        />
      </picture>
    </section>
  )
}

function Models() {
  const applyPreset = useConfig((s) => s.applyPreset)
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-4xl font-bold tracking-tight text-balance lg:text-5xl">
          Déjà montés, prêts à modifier
        </h2>
        <Link to="/claviers" className="inline-block py-1 text-sm font-semibold text-molten hover:underline">
          Voir les fiches
        </Link>
      </div>
      <ul className="mt-8 grid grid-cols-2 items-end gap-x-4 gap-y-8 lg:mt-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {presets.map((p) => (
          <li key={p.id}>
            <Link to="/configurateur" onClick={() => applyPreset(p)} className="group block rounded-md">
              <KeyboardThumb
                layoutId={p.layoutId}
                caseColor={p.caseColor}
                colors={p.colors}
                className="w-full transition-transform duration-200 group-hover:-translate-y-1"
              />
              <span className="mt-3 flex flex-col justify-between font-semibold sm:flex-row lg:mt-4">
                <span className="group-hover:text-molten">{p.name}</span>{' '}
                <span className="font-mono">{formatPrice(computePrice(p).total)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home() {
  usePageMeta('')
  return (
    <>
      <Hero />
      <ExplodedView />
      <SwitchBench />
      <Models />
    </>
  )
}
