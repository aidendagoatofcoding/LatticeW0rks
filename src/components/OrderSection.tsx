import { useState, type FormEvent } from 'react'
import { DISCOUNT, dropOffTimes, formatPrice, imageUrl } from '../data/catalog'
import { money, orderText, summarize, type Cart, type CartLine } from '../lib/cart'
import { QtyControl } from './Product'

const FORM_NAME = 'order-request'
const FORM_ENDPOINT = '/order-form.html'

type Status = 'idle' | 'pending' | 'success' | 'error'
type Errors = Partial<Record<'items' | 'name' | 'email' | 'dropoff' | 'dropoff-other' | 'outside-school-ack', string>>

type Receipt = {
  name: string
  dropoff: string
  lines: CartLine[]
  total: number
  discount: number
  hasUnpriced: boolean
  hasOutsideSchool: boolean
}

type Props = {
  cart: Cart
  setQty: (id: string, qty: number) => void
  clearCart: () => void
  discountCode: string
  setDiscountCode: (code: string) => void
}

export function OrderSummary({
  cart,
  setQty,
  discountCode,
  compact,
}: Pick<Props, 'cart' | 'setQty' | 'discountCode'> & { compact?: boolean }) {
  const s = summarize(cart, discountCode)

  if (s.lines.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line-strong p-6 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line-strong font-mono text-muted">
          0
        </div>
        <p className="mt-3 font-display font-semibold">Your order is empty</p>
        <p className="mt-1 text-sm text-muted">
          Hit <span className="text-plastic">+ Add</span> on anything in the shop
          and it lands here.
        </p>
      </div>
    )
  }

  return (
    <div>
      <ul className="divide-y divide-line">
        {s.lines.map(({ product, qty }) => (
          <li key={product.id} className="flex items-center gap-3 py-3">
            {product.image ? (
              <img
                src={product.image.startsWith('http') ? product.image : imageUrl(product.image, 120)}
                alt=""
                className="h-11 w-14 shrink-0 rounded object-cover"
                loading="lazy"
              />
            ) : (
              <span className="grid h-11 w-14 shrink-0 place-items-center rounded border border-line bg-night font-mono text-[10px] uppercase text-muted">
                part
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="font-mono text-xs text-muted">
                {product.price === null
                  ? 'Price at pickup'
                  : `${formatPrice(product.price)} × ${qty} = ${money(product.price * qty)}`}
              </p>
            </div>
            {!compact && (
              <QtyControl
                product={product}
                qty={qty}
                onChange={(q) => setQty(product.id, q)}
                compact
              />
            )}
            {compact && <span className="font-mono text-sm text-plastic">×{qty}</span>}
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1.5 border-t border-line pt-4 font-mono text-sm">
        <div className="flex justify-between text-muted">
          <dt>Subtotal</dt>
          <dd>{money(s.subtotal)}</dd>
        </div>
        {s.discount > 0 && (
          <div className="flex justify-between text-cyan">
            <dt>Discount code</dt>
            <dd>−{money(s.discount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-1.5 text-paper">
          <dt className="font-display text-base font-semibold">Pay in person</dt>
          <dd className="text-xl font-semibold">
            {money(s.total)}
            {s.hasUnpriced && <span className="text-sm text-muted"> + pickup-priced items</span>}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function OrderSection(props: Props) {
  const { cart, clearCart, discountCode, setDiscountCode } = props
  const s = summarize(cart, discountCode)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [dropoff, setDropoff] = useState('')
  const [receipt, setReceipt] = useState<Receipt | null>(null)

  function validate(data: FormData): Errors {
    const e: Errors = {}
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    if (s.lines.length === 0) e.items = 'Add at least one item before sending your request.'
    if (!name) e.name = 'Enter your full legal name.'
    else if (name.split(/\s+/).length < 2)
      e.name = 'Use your full legal name (first and last) or the order will not be processed.'
    if (!email) e.email = 'Enter your email so we can confirm your order.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'That email doesn’t look right.'
    if (!data.get('dropoff')) e.dropoff = 'Choose when you’d like to pick up and pay.'
    if (data.get('dropoff') === 'other' && !String(data.get('dropoff-other') ?? '').trim())
      e['dropoff-other'] = 'Tell us what time works for you.'
    if (s.hasOutsideSchool && !data.get('outside-school-ack'))
      e['outside-school-ack'] = 'Please confirm the outside-of-school hand-off.'
    return e
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'pending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const found = validate(data)
    setErrors(found)
    const firstKey = Object.keys(found)[0]
    if (firstKey) {
      const el =
        firstKey === 'items'
          ? document.getElementById('order-items')
          : (form.querySelector(`[name="${firstKey}"]`) as HTMLElement | null)
      el?.focus()
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }

    const body = new URLSearchParams()
    data.forEach((value, key) => body.append(key, String(value)))
    setStatus('pending')
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Submission failed')
      if (/\bdata-netlify\s*=/i.test(await response.text()))
        throw new Error('Form handling is unavailable')
      const chosen = String(data.get('dropoff'))
      setReceipt({
        name: String(data.get('name')).trim(),
        dropoff:
          chosen === 'other'
            ? String(data.get('dropoff-other')).trim()
            : (dropOffTimes.find((d) => d.value === chosen)?.label ?? chosen),
        lines: s.lines,
        total: s.total,
        discount: s.discount,
        hasUnpriced: s.hasUnpriced,
        hasOutsideSchool: s.hasOutsideSchool,
      })
      setStatus('success')
      clearCart()
      form.reset()
      setDropoff('')
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success' && receipt) {
    return (
      <section id="order" className="mx-auto max-w-3xl" aria-live="polite">
        <div className="clip-corner relative overflow-hidden rounded-2xl border border-cyan/40 bg-panel p-8 sm:p-10">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan/20 blur-3xl" aria-hidden="true" />
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">Request received</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">
            Thanks, {receipt.name.split(/\s+/)[0]}. Your order is in.
          </h2>
          <p className="mt-4 text-paper/80">
            Nothing has been charged. Bring payment to your drop-off:{' '}
            <strong className="text-paper">{receipt.dropoff}</strong>
            {receipt.hasOutsideSchool && ' — outside-of-school items are arranged separately, outside of school'}.
          </p>
          <ul className="mt-7 divide-y divide-line border-y border-line font-mono text-sm">
            {receipt.lines.map((l) => (
              <li key={l.product.id} className="flex justify-between gap-4 py-2.5">
                <span>
                  {l.qty} × {l.product.name}
                </span>
                <span className="text-muted">
                  {l.product.price === null ? 'at pickup' : money(l.product.price * l.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="font-display text-lg font-semibold">Pay in person</span>
            <span className="font-mono text-3xl font-semibold text-plastic">
              {money(receipt.total)}
              {receipt.hasUnpriced && <span className="text-base text-muted"> + pickup-priced</span>}
            </span>
          </div>
          {receipt.discount > 0 && (
            <p className="mt-2 text-right text-xs text-muted">
              Includes {money(receipt.discount)} off — your code is checked at pickup.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setStatus('idle')
              setReceipt(null)
              document.getElementById('fidgets')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="mt-9 rounded-md border border-line-strong px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-wider transition hover:border-plastic hover:text-plastic"
          >
            Start another order
          </button>
        </div>
      </section>
    )
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-sm text-plastic-hot">
        {errors[k]}
      </p>
    ) : null

  return (
    <section id="order" aria-labelledby="order-title">
      <div className="mb-10 max-w-2xl">
        <p className="font-mono text-xs tracking-[0.3em] text-plastic">05 / CONFIRMATION</p>
        <h2 id="order-title" className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Send your order request
        </h2>
        <p className="mt-3 text-muted">
          This isn't a checkout. Your request reserves the items — you pay in
          person when they're handed off.
        </p>
      </div>

      <form
        name={FORM_NAME}
        method="POST"
        action={FORM_ENDPOINT}
        data-netlify="true"
        netlify-honeypot="bot-field"
        noValidate
        onSubmit={submit}
        onChange={() => {
          if (status === 'error') setStatus('idle')
        }}
        className="grid gap-8 lg:grid-cols-[1fr_1.15fr]"
      >
        <input type="hidden" name="form-name" value={FORM_NAME} />
        <p hidden>
          <label>
            Leave empty
            <input name="bot-field" tabIndex={-1} autoComplete="off" />
          </label>
        </p>
        <input type="hidden" name="items" value={orderText(s.lines)} />
        <input type="hidden" name="item-count" value={s.itemCount} />
        <input type="hidden" name="subtotal" value={money(s.subtotal)} />
        <input type="hidden" name="discount" value={money(s.discount)} />
        <input
          type="hidden"
          name="estimated-total"
          value={`${money(s.total)}${s.hasUnpriced ? ' + pickup-priced items' : ''}`}
        />

        <div
          id="order-items"
          tabIndex={-1}
          className={`h-fit rounded-2xl border bg-panel/80 p-6 backdrop-blur outline-none lg:sticky lg:top-24 ${
            errors.items && s.lines.length === 0 ? 'border-plastic' : 'border-line'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">Your order</h3>
            <span className="font-mono text-xs text-muted">
              {s.itemCount} item{s.itemCount === 1 ? '' : 's'}
            </span>
          </div>
          <OrderSummary {...props} />
          {s.lines.length === 0 && err('items')}

          <div className="mt-6 border-t border-line pt-5">
            <label htmlFor="discount-code" className="text-sm font-medium">
              Discount code
              <span className="ml-2 font-normal text-muted">
                ${DISCOUNT.amount} off purchases over ${DISCOUNT.minimumSubtotal}
              </span>
            </label>
            <input
              id="discount-code"
              name="discount-code"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder="Enter code"
              maxLength={40}
              autoComplete="off"
              className="field mt-2 font-mono uppercase tracking-wider"
            />
            {discountCode.trim() && s.subtotal <= DISCOUNT.minimumSubtotal && (
              <p className="mt-1.5 text-xs text-muted">
                Add {money(DISCOUNT.minimumSubtotal - s.subtotal + 0.01)} more to use this code.
              </p>
            )}
            {s.discount > 0 && (
              <p className="mt-1.5 text-xs text-cyan">Code noted — it's verified at pickup.</p>
            )}
          </div>
        </div>

        <fieldset disabled={status === 'pending'} className="space-y-6 rounded-2xl border border-line bg-panel/50 p-6 sm:p-8">
          <div className="flex items-start gap-3 rounded-lg border border-plastic/40 bg-plastic/10 p-4 text-sm">
            <span className="font-display font-bold text-plastic">NOTICE</span>
            <span className="text-paper/90">
              Use your full legal name or the order will not be processed.
            </span>
          </div>

          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Full legal name <span className="text-plastic">*</span>
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={100}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
              className="field mt-2"
              placeholder="First and last name"
            />
            {err('name')}
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Email <span className="text-plastic">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="field mt-2"
              placeholder="you@example.com"
            />
            {err('email')}
          </div>

          <div role="radiogroup" aria-labelledby="dropoff-label" aria-describedby={errors.dropoff ? 'dropoff-error' : undefined}>
            <p id="dropoff-label" className="text-sm font-medium">
              Where to drop off <span className="text-plastic">*</span>
            </p>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
              {dropOffTimes.map((d) => (
                <label
                  key={d.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-3 text-sm transition ${
                    dropoff === d.value
                      ? 'border-cyan bg-cyan/10 text-paper'
                      : errors.dropoff
                        ? 'border-plastic/60'
                        : 'border-line-strong hover:border-cyan/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="dropoff"
                    value={d.value}
                    checked={dropoff === d.value}
                    onChange={() => setDropoff(d.value)}
                    className="accent-[var(--color-cyan)]"
                  />
                  {d.label}
                </label>
              ))}
            </div>
            {err('dropoff')}
            {dropoff === 'other' && (
              <div className="mt-3">
                <label htmlFor="dropoff-other" className="sr-only">
                  Other drop-off time
                </label>
                <input
                  id="dropoff-other"
                  name="dropoff-other"
                  maxLength={200}
                  aria-invalid={!!errors['dropoff-other']}
                  className="field"
                  placeholder="e.g. After school on Friday"
                  autoFocus
                />
                {err('dropoff-other')}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="text-sm font-medium">
              Order notes <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              maxLength={1000}
              className="field mt-2 resize-y"
              placeholder="Colors, custom requests, anything we should know"
            />
          </div>

          {s.hasOutsideSchool && (
            <div className="rounded-lg border border-hazard/40 bg-hazard/5 p-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  name="outside-school-ack"
                  value="yes"
                  aria-invalid={!!errors['outside-school-ack']}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-hazard)]"
                />
                <span>
                  I understand my order includes{' '}
                  <strong className="text-hazard">outside of school only</strong>{' '}
                  items, and those are handed off outside of school.
                </span>
              </label>
              {err('outside-school-ack')}
            </div>
          )}

          {status === 'error' && (
            <p role="alert" className="rounded-lg border border-plastic/50 bg-plastic/10 p-4 text-sm">
              Your request wasn't confirmed as sent. Everything you entered is
              still here — please try again in a moment.
            </p>
          )}

          <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              Pay in person:{' '}
              <span className="font-mono text-lg font-semibold text-paper">{money(s.total)}</span>
              {s.hasUnpriced && <span className="text-xs"> + pickup-priced items</span>}
            </p>
            <button
              type="submit"
              className="clip-corner bg-plastic px-8 py-4 font-display text-sm font-bold uppercase tracking-widest text-ink transition hover:bg-plastic-hot disabled:opacity-60"
            >
              {status === 'pending' ? 'Sending…' : 'Send order request'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
