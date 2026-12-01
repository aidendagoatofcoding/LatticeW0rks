import { useEffect, useState } from 'react'
import type { Product, Section } from '../../data/catalog'
import { formatPrice, imageUrl } from '../../data/catalog'
import { blankProduct } from '../../routes/admin'
import { dangerButton, field, ghostButton, primaryButton } from './ui'

type PersistFn = (next: Section[], note?: string) => Promise<void>

export function ProductsTab({
  sections,
  persist,
  busy,
  setDirty,
  notify,
}: {
  sections: Section[]
  persist: PersistFn
  busy: boolean
  setDirty: () => void
  notify: (message: string, isError?: boolean) => void
}) {
  const initialSection = sessionStorage.getItem('lw-admin-section') || sections[0]?.id || ''
  const [selected, setSelected] = useState(initialSection)
  const [product, setProduct] = useState<Product>(blankProduct())
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)

  useEffect(() => {
    sessionStorage.removeItem('lw-admin-section')
  }, [])
  useEffect(() => {
    if (!sections.some((s) => s.id === selected)) setSelected(sections[0]?.id || '')
  }, [sections, selected])
  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return
    }
    const url = URL.createObjectURL(imageFile)
    setImagePreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const active = sections.find((s) => s.id === selected)
  const products = active ? active.groups.flatMap((g) => g.products) : []
  const editing = editingId ? products.find((p) => p.id === editingId) : undefined

  function addProduct() {
    if (!active) {
      notify('Add a section first — products live inside sections.', true)
      return
    }
    if (!product.name.trim()) {
      notify('Enter a product name.', true)
      return
    }
    const id = product.id.trim() || `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-5)}`
    if (!editingId && sections.some((s) => s.groups.some((g) => g.products.some((p) => p.id === id))))) {
      notify('That product ID is already in use.', true)
      return
    }
    const next = sections.map((s) =>
      s.id !== active.id
        ? s
        : {
            ...s,
            groups: s.groups.map((g, i) =>
              i
                ? g
                : {
                    ...g,
                    products: editingId
                      ? g.products.map((p) => (p.id === editingId ? { ...product, id: editingId, name: product.name.trim(), image: p.image } : p))
                      : [...g.products, { ...product, id, name: product.name.trim() }],
                  },
            ),
          },
    )
    if (imageFile) {
      import('../../lib/liveCatalog').then(({ uploadProductImage }) =>
        uploadProductImage(imageFile, sessionStorage.getItem('lw-admin-token') || '')
          .then((url) => {
            const withUrl = next.map((s) => ({
              ...s,
              groups: s.groups.map((g) => ({ ...g, products: g.products.map((p) => (p.id === (editingId || id) ? { ...p, image: url } : p)) })),
            }))
            return persist(withUrl, 'Product saved with new photo.')
          })
          .catch((e) => notify(e instanceof Error ? e.message : 'Upload failed.', true)),
      )
    } else {
      void persist(next, editingId ? 'Product updated.' : 'Product added.')
    }
    setProduct(blankProduct())
    setImageFile(null)
    setEditingId(null)
  }

  function removeProduct(id: string) {
    if (!active) return
    const next = sections.map((s) =>
      s.id !== active.id ? s : { ...s, groups: s.groups.map((g) => ({ ...g, products: g.products.filter((x) => x.id !== id) })) },
    )
    setRemoving(null)
    void persist(next, 'Product removed.')
  }

  function startEdit(p: Product) {
    setEditingId(p.id)
    setProduct({ ...p })
    setImageFile(null)
    document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function cancelEdit() {
    setEditingId(null)
    setProduct(blankProduct())
    setImageFile(null)
  }

  const previewUrl = imagePreview || (editing?.image ? (editing.image.startsWith('http') ? editing.image : imageUrl(editing.image, 320)) : '')

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
      <section className="space-y-6">
        <div className="rounded-xl border border-line bg-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Product list</h2>
            <label className="text-sm text-muted">
              Section
              <select
                className={`${field} mt-1 w-48`}
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 space-y-2">
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-lg border border-line p-3 transition hover:border-line-strong">
                {p.image ? (
                  <img src={p.image.startsWith('http') ? p.image : imageUrl(p.image, 120)} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
                ) : (
                  <span className="grid h-12 w-16 shrink-0 place-items-center rounded border border-line bg-night font-mono text-[10px] uppercase text-muted">no photo</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="font-mono text-xs text-muted">
                    {formatPrice(p.price)} · max {p.max} per order{p.outsideSchool ? ' · outside school' : ''}
                  </p>
                </div>
                <button className="text-sm text-cyan transition hover:text-cyan/80" onClick={() => startEdit(p)}>Edit</button>
                {removing === p.id ? (
                  <span className="flex items-center gap-2 text-xs">
                    <button className={dangerButton} onClick={() => removeProduct(p.id)}>Confirm</button>
                    <button className="text-muted hover:text-paper" onClick={() => setRemoving(null)}>Keep</button>
                  </span>
                ) : (
                  <button className={dangerButton} onClick={() => setRemoving(p.id)}>Remove</button>
                )}
              </div>
            ))}
            {products.length === 0 && (
              <p className="rounded-lg border border-dashed border-line-strong p-6 text-center text-sm text-muted">
                No products in this section yet. Use the form to add your first one.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="product-form" className="h-fit rounded-xl border border-line bg-panel p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{editingId ? 'Edit product' : 'Add a product'}</h2>
          {editingId && <span className="rounded-full border border-cyan/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan">Editing</span>}
        </div>
        {editing && (
          <p className="mt-1 text-xs text-muted">
            Updating <strong className="text-paper">{editing.name}</strong>. Changes save when you press Save.
          </p>
        )}
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            Product name
            <input className={`${field} mt-1`} value={product.name} onChange={(e) => { setProduct({ ...product, name: e.target.value }); setDirty() }} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Price (USD)
              <input className={`${field} mt-1`} type="number" min="0" step="0.01" value={product.price ?? ''} onChange={(e) => { setProduct({ ...product, price: e.target.value === '' ? null : Number(e.target.value) }); setDirty() }} />
              <span className="mt-1 block text-xs text-muted">Leave empty for “price at pickup”.</span>
            </label>
            <label className="block text-sm">
              Max per order
              <input className={`${field} mt-1`} type="number" min="1" max="20" value={product.max} onChange={(e) => { setProduct({ ...product, max: Math.max(1, Math.min(20, Number(e.target.value) || 1)) }); setDirty() }} />
            </label>
          </div>
          <label className="block text-sm">
            Description
            <textarea className={`${field} mt-1`} rows={3} value={product.description || ''} onChange={(e) => { setProduct({ ...product, description: e.target.value }); setDirty() }} />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={!!product.outsideSchool}
              onChange={(e) => { setProduct({ ...product, outsideSchool: e.target.checked }); setDirty() }}
              className="h-4 w-4 accent-[var(--color-hazard)]"
            />
            Outside-school hand-off only
          </label>
          <div>
            <span className="text-sm">Product photo</span>
            <div className="mt-1 flex items-center gap-3">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="h-16 w-24 rounded border border-line object-cover" />
              ) : (
                <span className="grid h-16 w-24 place-items-center rounded border border-dashed border-line-strong font-mono text-[10px] uppercase text-muted">none</span>
              )}
              <label className={`${ghostButton} cursor-pointer`}>
                Choose file
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </label>
              {imageFile && <button className="text-xs text-muted hover:text-paper" onClick={() => setImageFile(null)}>Clear</button>}
            </div>
            <p className="mt-1 text-xs text-muted">Up to 5 MB. PNG, JPG, WebP, or GIF.</p>
          </div>
          <div className="flex gap-2 pt-2">
            <button className={primaryButton} disabled={busy} onClick={addProduct}>{editingId ? 'Save product' : 'Add product'}</button>
            {editingId && <button className={ghostButton} onClick={cancelEdit}>Cancel</button>}
          </div>
        </div>
      </section>
    </div>
  )
}
