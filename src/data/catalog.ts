// Public catalog defaults. The live catalog can be managed from /admin.
export type Product = {
  id: string
  name: string
  price: number | null
  detail?: string
  description?: string
  image?: string
  max: number
  outsideSchool?: boolean
}
export type Section = {
  id: string
  title: string
  kicker: string
  blurb: string
  groups: { title: string; products: Product[] }[]
}
export const catalog: Section[] = [
  { id: 'fidgets', title: 'Fidgets', kicker: '01', blurb: 'Pocket-sized, desk-friendly prints made to keep your hands busy.', groups: [{ title: 'Featured', products: [
    { id: 'infinity-cube', name: 'Infinity cube', description: 'A compact folding fidget with a satisfying flip.', price: 1.5, image: 'infinity-cube.png', max: 5 },
    { id: 'spiral-fidget', name: 'Spiral fidget', description: 'A smooth, twistable desk companion.', price: 2, image: 'spiral-fidget.png', max: 5 },
    { id: 'chainmail', name: 'Chainmail fidget', description: 'A flexible linked-print fidget.', price: 3, image: 'chainmail.png', max: 5 },
  ] }] },
  { id: 'desk-toys', title: 'Desk toys', kicker: '02', blurb: 'Small prints for your workspace, shelf, or collection.', groups: [{ title: 'Made to order', products: [
    { id: 'desk-organizer', name: 'Mini desk organizer', description: 'A compact organizer for small everyday items.', price: 4, max: 5 },
    { id: 'cable-keeper', name: 'Cable keeper set', description: 'A simple set to keep charging cables tidy.', price: 2, max: 5 },
  ] }] },
]
export const allProducts: Product[] = catalog.flatMap((s) => s.groups.flatMap((g) => g.products))
export function catalogProducts(sections: Section[]): Product[] {
  return sections.flatMap((s) => s.groups.flatMap((g) => g.products))
}
export const productById = new Map(allProducts.map((p) => [p.id, p]))
export const DISCOUNT = { amount: 1, minimumSubtotal: 5 }
export const dropOffTimes = [
  { value: 'first thing in the morning', label: 'First thing in the morning' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'other', label: 'Other' },
] as const
export function formatPrice(price: number | null) {
  if (price === null) return 'Price at pickup'
  return `$${price % 1 === 0 ? price.toFixed(0) : price.toFixed(2)}`
}
export function imageUrl(file: string, width: number) {
  return `/.netlify/images?url=/img/${encodeURIComponent(file)}&w=${width}&fm=webp`
}
