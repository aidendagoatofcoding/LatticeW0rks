import type { Section } from '../../data/catalog'
import type { Tab } from '../../routes/admin'

export function OverviewTab({
  sections,
  stats,
  busy,
  onGoTo,
}: {
  sections: Section[]
  stats: { sections: number; products: number; withImages: number; unpriced: number; lastUpdated: string }
  busy: boolean
  onGoTo: (tab: Tab, sectionId?: string) => void
}) {
  const cards = [
    { label: 'Sections', value: stats.sections, tab: 'sections' as const, hint: 'Storefront categories' },
    { label: 'Products', value: stats.products, tab: 'products' as const, hint: 'Across all sections' },
    { label: 'With photos', value: stats.withImages, tab: 'products' as const, hint: 'Photos sell best' },
    { label: 'Price at pickup', value: stats.unpriced, tab: 'products' as const, hint: 'No price set yet' },
  ]
  return (
    <div className="mt-8 space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => onGoTo(c.tab)}
            className="rounded-xl border border-line bg-panel p-5 text-left transition hover:-translate-y-0.5 hover:border-line-strong disabled:hover:translate-y-0"
            disabled={busy}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{c.label}</p>
            <p className="mt-2 font-display text-4xl font-bold text-paper">{c.value}</p>
            <p className="mt-1 text-xs text-muted">{c.hint}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel p-5">
          <h2 className="font-display text-lg font-bold">Recent sections</h2>
          <p className="mt-1 text-sm text-muted">Jump straight into a section's products.</p>
          <ul className="mt-4 divide-y divide-line">
            {sections.map((s) => {
              const count = s.groups.reduce((n, g) => n + g.products.length, 0)
              return (
                <li key={s.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{s.title}</p>
                    <p className="font-mono text-xs text-muted">{count} product{count === 1 ? '' : 's'}</p>
                  </div>
                  <button className="text-sm text-cyan transition hover:text-cyan/80" onClick={() => onGoTo('products', s.id)}>
                    Manage →
                  </button>
                </li>
              )
            })}
            {sections.length === 0 && <li className="py-3 text-sm text-muted">No sections yet. Add your first one.</li>}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-panel p-5">
          <h2 className="font-display text-lg font-bold">Quick checklist</h2>
          <p className="mt-1 text-sm text-muted">Keep the storefront looking its best.</p>
          <ul className="mt-4 space-y-3 text-sm">
            <ChecklistItem done={stats.products > 0} label="At least one product listed" />
            <ChecklistItem done={stats.withImages === stats.products && stats.products > 0} label="Every product has a photo" />
            <ChecklistItem done={stats.unpriced === 0} label="Every product has a price" />
            <ChecklistItem done={stats.sections >= 2} label="Two or more storefront sections" />
          </ul>
          <p className="mt-5 border-t border-line pt-4 font-mono text-xs text-muted">Catalog last loaded {stats.lastUpdated}</p>
        </div>
      </div>
    </div>
  )
}

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-xs font-bold ${
          done ? 'border-cyan bg-cyan/15 text-cyan' : 'border-line-strong text-muted'
        }`}
      >
        {done ? '✓' : '·'}
      </span>
      <span className={done ? 'text-muted line-through' : 'text-paper'}>{label}</span>
    </li>
  )
}
