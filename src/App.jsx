import Scene from './components/three/Scene'
import ConfigPanel from './components/ConfigPanel'

export default function App() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-line px-6 py-4">
        <a href="/" className="flex items-center gap-3">
          <img src="/keyforge-mark.svg" alt="" className="size-8" />
          <span className="font-display text-xl font-bold tracking-tight">KeyForge</span>
        </a>
        <nav aria-label="Navigation principale" className="hidden gap-6 text-sm text-ink-muted sm:flex">
          <span>Claviers</span>
          <span>Guide</span>
          <span>À propos</span>
        </nav>
      </header>

      <main className="grid min-h-0 flex-1 grid-rows-[55vh_1fr] gap-4 p-4 lg:grid-cols-3 lg:grid-rows-1">
        <section className="min-h-0 rounded-lg lg:col-span-2" aria-label="Aperçu du clavier">
          <Scene />
        </section>
        <ConfigPanel />
      </main>
    </div>
  )
}
