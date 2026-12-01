import { DISCOUNT, allProducts, type Product } from '../data/catalog'

let activeProducts: Product[] = allProducts
export function setActiveProducts(products: Product[]) {
  activeProducts = products
}

export type Cart = Record<string, number>

export type CartLine = { product: Product; qty: number }

export function cartLines(cart: Cart): CartLine[] {
  return Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ product: activeProducts.find((p) => p.id === id)!, qty }))
    .filter((line) => line.product)
}

export function summarize(cart: Cart, discountCode: string) {
  const lines = cartLines(cart)
  const itemCount = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce(
    (sum, l) => sum + (l.product.price ?? 0) * l.qty,
    0,
  )
  const hasUnpriced = lines.some((l) => l.product.price === null)
  const hasOutsideSchool = lines.some((l) => l.product.outsideSchool)
  const discountEligible =
    discountCode.trim().length > 0 && subtotal > DISCOUNT.minimumSubtotal
  const discount = discountEligible ? DISCOUNT.amount : 0
  const total = Math.max(0, subtotal - discount)
  return {
    lines,
    itemCount,
    subtotal,
    discount,
    total,
    hasUnpriced,
    hasOutsideSchool,
  }
}

export function money(n: number) {
  return `$${n.toFixed(2)}`
}

/** Plain-text order summary sent with the form submission. */
export function orderText(lines: CartLine[]) {
  return lines
    .map(
      (l) =>
        `${l.qty} × ${l.product.name}${l.product.detail ? ` (${l.product.detail})` : ''} — ${
          l.product.price === null
            ? 'price at pickup'
            : money(l.product.price * l.qty)
        }${l.product.outsideSchool ? ' [outside of school only]' : ''}`,
    )
    .join('\n')
}
