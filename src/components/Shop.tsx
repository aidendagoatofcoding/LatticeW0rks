import type { Section } from '../data/catalog'
import type { Cart } from '../lib/cart'
import { ProductCard, ProductRow } from './Product'

export function Shop({
  cart,
  setQty,
  catalog,
}: {
  cart: Cart
  setQty: (id: string, qty: number) => void
  catalog: Section[]
}) {
  return (
    <div className="space-y-24">
      {catalog.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className={
            section.groups.some((g) => g.products.some((p) => p.outsideSchool))
              ? 'relative rounded-2xl border border-hazard/40 bg-hazard/[0.03] p-5 sm:p-8'
              : ''
          }
        >
          {(() => {
            const withImages = section.groups.filter((g) =>
              g.products.every((p) => p.image),
            )
            const lists = section.groups.filter((g) =>
              g.products.some((p) => !p.image),
            )
            return (
              <div className="space-y-12">
                {withImages.map((group) => (
                  <div key={group.title}>
                    {section.groups.length > 1 && (
                      <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.2em] text-cyan">
                        {group.title}
                      </h3>
                    )}
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {group.products.map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          qty={cart[p.id] ?? 0}
                          onChange={(q) => setQty(p.id, q)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
                {lists.length > 0 && (
                  <div className="grid gap-5 md:grid-cols-2">
                    {lists.map((group) => (
                      <div
                        key={group.title}
                        className="rounded-xl border border-line bg-panel/70 px-5 pb-2 pt-4 backdrop-blur"
                      >
                        <h3 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-cyan">
                          {group.title}
                        </h3>
                        <ul className="mt-1">
                          {group.products.map((p) => (
                            <ProductRow
                              key={p.id}
                              product={p}
                              qty={cart[p.id] ?? 0}
                              onChange={(q) => setQty(p.id, q)}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })()}
        </section>
      ))}
    </div>
  )
}
