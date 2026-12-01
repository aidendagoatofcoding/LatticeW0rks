import { describe, expect, it } from 'vitest'
import { orderText, summarize } from './cart'

describe('summarize', () => {
  it('totals priced items', () => {
    const s = summarize({ 'desk-organizer': 2, 'infinity-cube': 1 }, '')
    expect(s.itemCount).toBe(3)
    expect(s.subtotal).toBe(9.5)
    expect(s.total).toBe(9.5)
    expect(s.discount).toBe(0)
  })

  it('applies $1 off only when a code is entered and subtotal is over $5', () => {
    expect(summarize({ 'infinity-cube': 1 }, 'CODE').discount).toBe(0)
    expect(summarize({ 'desk-organizer': 2 }, 'CODE').total).toBe(7)
    expect(summarize({ 'desk-organizer': 2 }, '  ').discount).toBe(0)
  })

  it('formats an order summary', () => {
    const s = summarize({ 'infinity-cube': 2 }, '')
    expect(orderText(s.lines)).toContain('2 × Infinity cube')
  })

  it('ignores unknown ids and zero quantities', () => {
    expect(summarize({ nope: 3, 'infinity-cube': 0 }, '').lines).toHaveLength(0)
  })
})
