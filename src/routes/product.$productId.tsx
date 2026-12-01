import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { formatPrice, type Product, type Section } from '../data/catalog'
import { loadCatalog } from '../lib/liveCatalog'

export const Route = createFileRoute('/product/$productId')({ component: ProductPage })
function ProductPage() {
  const { productId } = Route.useParams()
  const [sections, setSections] = useState<Section[]>([])
  useEffect(() => { void loadCatalog().then(setSections) }, [])
  const product: Product | undefined = sections.flatMap(s => s.groups.flatMap(g => g.products)).find(p => p.id === productId)
  if (!sections.length) return <main className="mx-auto max-w-4xl px-5 py-20 text-muted">Loading product…</main>
  if (!product) return <main className="mx-auto max-w-4xl px-5 py-20"><Link to="/" className="text-cyan">← Back to shop</Link><h1 className="mt-6 font-display text-3xl font-bold">Product not found</h1></main>
  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-12 sm:px-8"><Link to="/" className="text-sm text-cyan">← Back to shop</Link><article className="mt-8 grid gap-8 overflow-hidden rounded-2xl border border-line bg-panel md:grid-cols-2">{product.image && <img src={product.image.startsWith('http') ? product.image : `/${product.image.startsWith('/') ? product.image.slice(1) : `img/${product.image}`}`} alt={product.name} className="h-full min-h-72 w-full object-cover" />}<div className="p-7 md:p-10"><p className="font-mono text-xs uppercase tracking-[.25em] text-cyan">LatticeWorks product</p><h1 className="mt-3 font-display text-4xl font-bold">{product.name}</h1><p className="mt-3 font-mono text-xl text-plastic">{formatPrice(product.price)}</p><p className="mt-6 leading-relaxed text-muted">{product.description || product.detail || 'A small-batch 3D-printed item, made with care.'}</p><p className="mt-8 text-sm text-muted">Order requests are submitted online. Pickup and payment are arranged in person; no online payments are accepted.</p><Link to="/" className="mt-8 inline-flex rounded-md bg-plastic px-5 py-3 font-display text-sm font-bold uppercase tracking-wider text-ink">Browse and add to order</Link></div></article></main>
}
