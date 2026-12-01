import type { Section } from '../data/catalog'

export function LatticeMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M16 2 30 16 16 30 2 16Z" />
      <path d="M9 9l14 14M23 9 9 23M16 2v28M2 16h28" opacity=".55" />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SiteHeader({
  itemCount,
  sections,
}: {
  itemCount: number
  sections: Section[]
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" aria-label="latticeworks home">
          <LatticeMark className="h-8 w-8 text-cyan" />
          <span className="font-display text-xl font-bold tracking-tight">
            lattice<span className="text-plastic">works</span>
          </span>
        </a>
        <nav className="hidden items-center gap-7 text-sm text-muted lg:flex" aria-label="Shop sections">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="transition hover:text-paper">
              {s.title}
            </a>
          ))}
          <a href="#how" className="transition hover:text-paper">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-cyan/30 bg-cyan/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_var(--color-cyan)]" />
            Pay in person only
          </span>
          <a
            href="#order"
            className="relative inline-flex items-center gap-2 rounded-md border border-line-strong bg-panel px-4 py-2 font-display text-sm font-semibold uppercase tracking-wider transition hover:border-plastic hover:text-plastic"
          >
            Order
            <span
              key={itemCount}
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[11px] ${
                itemCount > 0 ? 'animate-bump bg-plastic text-ink' : 'bg-line-strong text-muted'
              }`}
            >
              {itemCount}
            </span>
          </a>
        </div>
      </div>
    </header>
  )
}
