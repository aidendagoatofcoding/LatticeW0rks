import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Hero, Ticker } from '../components/Hero'
import { OrderSection, OrderSummary } from '../components/OrderSection'
import { LatticeMark, SiteHeader } from '../components/SiteHeader'
import { Shop } from '../components/Shop'
import { catalog as defaultCatalog, catalogProducts, type Section } from '../data/catalog'
import { loadCatalog } from '../lib/liveCatalog'
import { money, setActiveProducts, summarize, type Cart } from '../lib/cart'

export const Route = createFileRoute('/')({
  component: Home,
})

const STORAGE_KEY = 'latticeworks-cart'

function Home() {
  const [cart, setCart] = useState<Cart>({})
  const [sections, setSections] = useState<Section[]>(defaultCatalog)
  const [discountCode, setDiscountCode] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [orderInView, setOrderInView] = useState(false)

  useEffect(() => { void loadCatalog().then((loadedCatalog) => { setSections(loadedCatalog); setActiveProducts(catalogProducts(loadedCatalog)) }) }, [])

  // Restore a saved cart after hydration (browser-only).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
      if (saved && typeof saved === 'object') {
        const clean: Cart = {}
        for (const [id, qty] of Object.entries(saved)) {
          const p = catalogProducts(sections).find((item) => item.id === id)
          if (p && typeof qty === 'number' && qty > 0)
            clean[id] = Math.min(p.max, Math.floor(qty))
        }
        setCart(clean)
      }
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true)
  }, [sections])

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart, loaded])

  useEffect(() => {
    const el = document.getElementById('order')
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOrderInView(entry.isIntersecting), {
      rootMargin: '0px 0px -20% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const setQty = (id: string, qty: number) =>
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })

  const summary = summarize(cart, discountCode)

  return (
    <div className="relative z-10 min-h-screen">
      <SiteHeader itemCount={summary.itemCount} sections={sections} />
      <main>
        <Hero />
        <Ticker />

        <div className="mx-auto mt-24 grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_320px] xl:gap-16">
          <Shop cart={cart} setQty={setQty} catalog={sections} />

          <aside className="hidden lg:block" aria-label="Order summary">
            <div className="sticky top-24 rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Your order</h2>
                <span className="rounded-full border border-cyan/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan">
                  In person
                </span>
              </div>
              <OrderSummary cart={cart} setQty={setQty} discountCode={discountCode} compact />
              <a
                href="#order"
                className={`clip-corner mt-5 block py-3 text-center font-display text-sm font-bold uppercase tracking-widest transition ${
                  summary.itemCount > 0
                    ? 'bg-plastic text-ink hover:bg-plastic-hot'
                    : 'pointer-events-none bg-line text-muted'
                }`}
                aria-disabled={summary.itemCount === 0}
              >
                Review &amp; send request
              </a>
              <p className="mt-3 text-center text-xs text-muted">
                No online payments. You pay at drop-off.
              </p>
            </div>
          </aside>
        </div>

        <div className="mx-auto mt-32 max-w-7xl px-5 pb-28 sm:px-8">
          <OrderSection
            cart={cart}
            setQty={setQty}
            clearCart={() => {
              setCart({})
              setDiscountCode('')
            }}
            discountCode={discountCode}
            setDiscountCode={setDiscountCode}
          />
        </div>
      </main>

      <footer className="border-t border-line bg-night/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <LatticeMark className="h-6 w-6 text-cyan" />
            <span className="font-display font-semibold text-paper">latticeworks</span>
            <span>· In-person pickup & payment</span>
          </div>
          <p className="max-w-md md:text-right">
            Small-batch 3D-printed fidgets, desk toys, and everyday accessories.
            Orders are requests for in-person pickup and payment only.
          </p>
        </div>
      </footer>

      {/* Mobile order bar */}
      <div
        className={`fixed inset-x-3 bottom-3 z-50 transition duration-300 lg:hidden ${
          summary.itemCount > 0 && !orderInView
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-24 opacity-0'
        }`}
      >
        <a
          href="#order"
          className="flex items-center justify-between rounded-xl border border-plastic/50 bg-ink/95 px-5 py-3.5 shadow-[0_20px_40px_-10px_rgb(0_0_0/0.8)] backdrop-blur"
        >
          <span className="font-mono text-sm">
            <span className="text-plastic">{summary.itemCount}</span> item
            {summary.itemCount === 1 ? '' : 's'} · {money(summary.total)}
          </span>
          <span className="font-display text-sm font-bold uppercase tracking-widest text-plastic">
            Review order →
          </span>
        </a>
      </div>
    </div>
  )
}
