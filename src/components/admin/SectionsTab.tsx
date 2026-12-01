import { useState } from 'react'
import type { Section } from '../../data/catalog'
import { dangerButton, field, ghostButton, primaryButton } from './ui'

type PersistFn = (next: Section[], note?: string) => Promise<void>

export function SectionsTab({
  sections,
  persist,
  busy,
}: {
  sections: Section[]
  persist: PersistFn
  busy: boolean
}) {
  const [newSection, setNewSection] = useState('')
  const [removing, setRemoving] = useState<string | null>(null)

  function addSection() {
    const title = newSection.trim()
    if (!title) return
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (sections.some((s) => s.id === id)) return
    const next: Section[] = [
      ...sections,
      {
        id,
        title,
        kicker: String(sections.length + 1).padStart(2, '0'),
        blurb: '',
        groups: [{ title: 'Featured', products: [] }],
      },
    ]
    setNewSection('')
    void persist(next, `Section “${title}” added.`)
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= sections.length) return
    const next = [...sections]
    ;[next[index], next[target]] = [next[target], next[index]]
    void persist(next.map((s, i) => ({ ...s, kicker: String(i + 1).padStart(2, '0') })), 'Section order saved.')
  }

  function removeSection(id: string) {
    const next = sections.filter((s) => s.id !== id)
    setRemoving(null)
    void persist(next, 'Section removed.')
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
      <section className="rounded-xl border border-line bg-panel p-5">
        <h2 className="font-display text-xl font-bold">Storefront sections</h2>
        <p className="mt-1 text-sm text-muted">
          Sections appear on the storefront in this order. Editing a title or description here updates the public page.
        </p>
        <ul className="mt-5 space-y-3">
          {sections.map((s, i) => {
            const count = s.groups.reduce((n, g) => n + g.products.length, 0)
            return (
              <li key={s.id} className="rounded-lg border border-line p-4">
                {removing === s.id ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span>
                      Delete <strong>{s.title}</strong> and its {count} product{count === 1 ? '' : 's'}? This can't be undone.
                    </span>
                    <span className="flex gap-3">
                      <button className={dangerButton} onClick={() => removeSection(s.id)}>Yes, delete</button>
                      <button className="text-muted hover:text-paper" onClick={() => setRemoving(null)}>Keep it</button>
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-muted">{s.kicker}</span>
                      <span className="flex items-center gap-1">
                        <button title="Move up" aria-label={`Move ${s.title} up`} disabled={i === 0 || busy} onClick={() => move(i, -1)} className="px-2 text-muted transition hover:text-paper disabled:opacity-20">↑</button>
                        <button title="Move down" aria-label={`Move ${s.title} down`} disabled={i === sections.length - 1 || busy} onClick={() => move(i, 1)} className="px-2 text-muted transition hover:text-paper disabled:opacity-20">↓</button>
                      </span>
                    </div>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <label className="text-sm">
                        Title
                        <input
                          className={`${field} mt-1`}
                          value={s.title}
                          onChange={(e) => {
                            const title = e.target.value
                            // Local edit only; saved when the field loses focus or Save is pressed.
                            sections[i].title = title
                          }}
                          onBlur={() => void persist(sections)}
                        />
                      </label>
                      <label className="text-sm">
                        Short description
                        <input
                          className={`${field} mt-1`}
                          value={s.blurb}
                          onChange={(e) => {
                            sections[i].blurb = e.target.value
                          }}
                          onBlur={() => void persist(sections)}
                        />
                      </label>
                    </div>
                    <p className="mt-2 font-mono text-xs text-muted">{count} product{count === 1 ? '' : 's'} · /#{s.id}</p>
                    <button className={`${dangerButton} mt-2`} onClick={() => setRemoving(s.id)}>Delete section</button>
                  </>
                )}
              </li>
            )
          })}
          {sections.length === 0 && (
            <li className="rounded-lg border border-dashed border-line-strong p-6 text-center text-sm text-muted">
              No sections yet. Add your first storefront section on the right.
            </li>
          )}
        </ul>
        <button className={`${primaryButton} mt-5`} disabled={busy || !sections.length} onClick={() => void persist(sections, 'Section details saved.')}>
          Save section details
        </button>
      </section>

      <section className="h-fit rounded-xl border border-line bg-panel p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-xl font-bold">Add a section</h2>
        <p className="mt-1 text-sm text-muted">A new section starts empty — add products to it from the Products tab.</p>
        <div className="mt-4 space-y-3">
          <input
            className={field}
            placeholder="Section name, e.g. Seasonal prints"
            value={newSection}
            onChange={(e) => setNewSection(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSection() } }}
          />
          <button className={`${primaryButton} w-full`} disabled={busy || !newSection.trim()} onClick={addSection}>Add section</button>
          {newSection.trim() && sections.some((s) => s.id === newSection.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) && (
            <p className="text-xs text-plastic">A section with that name already exists.</p>
          )}
        </div>
        <div className="mt-6 border-t border-line pt-4">
          <button className={ghostButton} disabled={busy} onClick={() => void persist(sections, 'Section order saved.')}>Save current order</button>
        </div>
      </section>
    </div>
  )
}
