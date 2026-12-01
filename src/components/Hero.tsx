import { imageUrl } from '../data/catalog'

const floaters = [
  { file: 'infinity-cube.png', alt: 'Infinity cube fidget', className: 'right-[4%] top-[8%] w-56', tilt: '4deg', delay: '0s' },
  { file: 'chainmail.png', alt: 'Chainmail fidget', className: 'right-[30%] top-[40%] w-60', tilt: '-6deg', delay: '-2.5s' },
  { file: 'spiral-fidget.png', alt: 'Spiral fidget', className: 'right-[6%] top-[58%] w-40', tilt: '8deg', delay: '-4.5s' },
]

const steps = [
  {
    n: '01',
    title: 'Build your order',
    body: 'Browse fidgets, desk toys, and everyday accessories. Quantities and prices update as you go.',
  },
  {
    n: '02',
    title: 'Send the request',
    body: 'Use your full legal name and pick a drop-off time. Nothing is charged online.',
  },
  {
    n: '03',
    title: 'Pay in person',
    body: 'Pay at hand-off — first thing in the morning, at lunch, or a time you arrange.',
  },
]

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[560px] lg:h-[640px]">
        <img
          src={imageUrl('lattice-banner.png', 1800)}
          alt=""
          className="h-full w-full object-cover object-[70%_50%] opacity-70"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-16 sm:px-8 lg:min-h-[600px] lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div className="max-w-2xl">
          <p className="animate-rise font-mono text-xs uppercase tracking-[0.3em] text-cyan">
            3D-printed toy shop · est. in the lattice
          </p>
          <h1
            className="mt-5 animate-rise font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl"
            style={{ animationDelay: '80ms' }}
          >
            Printed in plastic.
            <br />
            <span className="relative inline-block text-plastic">
              Paid in person.
              <svg
                viewBox="0 0 300 14"
                className="absolute -bottom-2 left-0 w-full text-plastic/60"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 10 Q 75 2 150 8 T 298 6" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p
            className="mt-7 max-w-lg animate-rise text-lg leading-relaxed text-paper/80"
            style={{ animationDelay: '160ms' }}
          >
            Small-batch 3D-printed fidgets, desk toys, and everyday accessories.
            Send an order request here, then arrange in-person pickup and
            payment. No cards, no checkout, no online payments.
          </p>
          <div
            className="mt-9 flex animate-rise flex-wrap items-center gap-4"
            style={{ animationDelay: '240ms' }}
          >
            <a
              href="#fidgets"
              className="clip-corner bg-plastic px-7 py-3.5 font-display text-sm font-bold uppercase tracking-widest text-ink transition hover:bg-plastic-hot"
            >
              Browse the shop
            </a>
            <a
              href="#how"
              className="px-2 py-3.5 font-display text-sm font-semibold uppercase tracking-widest text-paper/80 underline decoration-cyan/50 underline-offset-8 transition hover:text-cyan"
            >
              How it works
            </a>
          </div>
        </div>

        <div className="relative hidden lg:block" aria-hidden="true">
          {floaters.map((f) => (
            <figure
              key={f.file}
              className={`absolute animate-float overflow-hidden rounded-lg border border-line-strong bg-panel p-1.5 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] ${f.className}`}
              style={{ ['--tilt' as string]: f.tilt, animationDelay: f.delay }}
            >
              <img src={imageUrl(f.file, 480)} alt={f.alt} className="aspect-[4/3] w-full rounded object-cover" />
            </figure>
          ))}
        </div>
      </div>

      <div id="how" className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="bg-night/95 p-6 sm:p-7">
            <p className="font-mono text-xs text-plastic">{s.n}</p>
            <h2 className="mt-2 font-display text-xl font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </div>
        ))}
        </div>
      </div>
    </section>
  )
}

export function Ticker() {
  const items = [
    'No online payments',
    'Pay in person at drop-off',
    'Full legal name required',
    '$1 off orders over $5 with a code',
    'Custom 3D-printed',
  ]
  const row = [...items, ...items]
  return (
    <div className="relative mt-16 -rotate-1 border-y border-plastic/40 bg-plastic py-3 text-ink" aria-label={items.join('. ')}>
      <div className="flex w-max animate-ticker gap-10 whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.25em]" aria-hidden="true">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t}
            <span className="text-ink/40">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}
