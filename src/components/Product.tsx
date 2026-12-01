import { formatPrice, imageUrl, type Product } from '../data/catalog'
import { Link } from '@tanstack/react-router'

type QtyProps = {
  product: Product
  qty: number
  onChange: (qty: number) => void
  compact?: boolean
}

export function QtyControl({ product, qty, onChange, compact }: QtyProps) {
  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => onChange(1)}
        className={`group/add inline-flex items-center gap-2 rounded-md bg-plastic font-display font-semibold uppercase tracking-wider text-ink transition hover:bg-plastic-hot active:translate-y-px ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        }`}
        aria-label={`Add ${product.name} to order`}
      >
        <span className="text-base leading-none transition group-hover/add:rotate-90">
          +
        </span>
        Add
      </button>
    )
  }
  return (
    <div
      className={`inline-flex items-center rounded-md border border-plastic/60 bg-plastic/10 font-mono ${
        compact ? 'text-xs' : 'text-sm'
      }`}
    >
      <button
        type="button"
        onClick={() => onChange(qty - 1)}
        className="px-3 py-1.5 text-plastic transition hover:bg-plastic/20"
        aria-label={`Remove one ${product.name}`}
      >
        −
      </button>
      <span
        key={qty}
        className="min-w-7 animate-bump text-center font-semibold text-paper"
        aria-live="polite"
        aria-label={`${qty} in order`}
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(product.max, qty + 1))}
        disabled={qty >= product.max}
        className="px-3 py-1.5 text-plastic transition hover:bg-plastic/20 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`Add one more ${product.name}`}
      >
        +
      </button>
    </div>
  )
}

export function ProductCard({
  product,
  qty,
  onChange,
}: QtyProps) {
  const inCart = qty > 0
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border bg-panel/80 backdrop-blur transition duration-300 hover:-translate-y-1 ${
        inCart
          ? 'border-plastic/70 shadow-[0_0_0_1px_rgb(255_107_31/0.4),0_20px_50px_-20px_rgb(255_107_31/0.5)]'
          : 'border-line hover:border-line-strong'
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-night">
        {product.image && (
          <img
            src={product.image.startsWith('http') ? product.image : imageUrl(product.image, 640)}
            alt={product.name}
            loading="lazy"
            width={640}
            height={480}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent opacity-80" />
        <span className="clip-tag absolute left-0 top-4 bg-ink/85 py-1 pl-3 pr-5 font-mono text-sm font-semibold text-cyan backdrop-blur">
          {formatPrice(product.price)}
        </span>
        {product.outsideSchool && (
          <span className="absolute right-3 top-3 rounded bg-hazard px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-ink">
            Outside school
          </span>
        )}
        {inCart && (
          <span className="absolute bottom-3 right-3 grid h-8 min-w-8 place-items-center rounded-full bg-plastic px-2 font-mono text-sm font-semibold text-ink">
            ×{qty}
          </span>
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-4">
        <div>
          <h4 className="font-display text-lg font-semibold leading-tight">
            <Link to="/product/$productId" params={{ productId: product.id }} className="hover:text-cyan">{product.name}</Link>
          </h4>
          {product.detail && (
            <p className="mt-0.5 text-sm text-muted">{product.detail}</p>
          )}
        </div>
        <QtyControl product={product} qty={qty} onChange={onChange} />
      </div>
    </article>
  )
}

export function ProductRow({ product, qty, onChange }: QtyProps) {
  return (
    <li
      className={`flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0 ${
        qty > 0 ? 'text-paper' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="font-medium">
          <Link to="/product/$productId" params={{ productId: product.id }} className="hover:text-cyan">{product.name}</Link>
          {product.detail && (
            <span className="ml-2 text-sm text-muted">{product.detail}</span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span
          className={`font-mono text-sm ${product.price === null ? 'text-muted' : 'text-cyan'}`}
        >
          {formatPrice(product.price)}
        </span>
        <QtyControl product={product} qty={qty} onChange={onChange} compact />
      </div>
    </li>
  )
}
