import { field, primaryButton } from './ui'

export function AdminLogin({
  email,
  setEmail,
  password,
  setPassword,
  onSubmit,
  busy,
  message,
}: {
  email: string
  setEmail: (v: string) => void
  password: string
  setPassword: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
  busy: boolean
  message: string
}) {
  return (
    <main className="mx-auto min-h-screen max-w-lg px-5 py-20">
      <a href="/" className="text-sm text-cyan">← Storefront</a>
      <h1 className="mt-8 font-display text-4xl font-bold">LatticeWorks admin</h1>
      <p className="mt-3 text-muted">Sign in with the admin account you created in Supabase.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-xl border border-line bg-panel p-6">
        <label className="block text-sm">
          Email
          <input className={`${field} mt-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label className="block text-sm">
          Password
          <input className={`${field} mt-1`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button className={`${primaryButton} w-full`} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {message && <p role="alert" className="text-sm text-plastic">{message}</p>}
      </form>
    </main>
  )
}

export function AdminHeader({
  active,
  onTab,
  onSignOut,
  busy,
  dirty,
  loading,
  productCount,
  sectionCount,
}: {
  active: 'overview' | 'products' | 'sections'
  onTab: (t: 'overview' | 'products' | 'sections') => void
  onSignOut: () => void
  busy: boolean
  dirty: boolean
  loading: boolean
  productCount: number
  sectionCount: number
}) {
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: `Products (${productCount})` },
    { id: 'sections', label: `Sections (${sectionCount})` },
  ] as const
  return (
    <header className="border-b border-line pb-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <a href="/" className="text-sm text-cyan">← View store</a>
          <h1 className="mt-2 font-display text-4xl font-bold">Store manager</h1>
        </div>
        <div className="flex items-center gap-3">
          {busy && <span className="font-mono text-xs uppercase tracking-wider text-cyan">Saving…</span>}
          {!busy && dirty && <span className="font-mono text-xs uppercase tracking-wider text-hazard">Unsaved edits</span>}
          {!busy && !dirty && !loading && <span className="font-mono text-xs uppercase tracking-wider text-cyan">All changes saved</span>}
          <button className="rounded-md border border-line px-4 py-2 text-sm transition hover:border-line-strong hover:text-paper" onClick={onSignOut}>Sign out</button>
        </div>
      </div>
      <nav className="mt-5 flex gap-1" aria-label="Admin areas">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onTab(t.id)}
            aria-current={active === t.id ? 'page' : undefined}
            className={`rounded-t-md border-b-2 px-4 py-2.5 font-display text-sm font-semibold uppercase tracking-wide transition ${
              active === t.id
                ? 'border-plastic text-paper'
                : 'border-transparent text-muted hover:text-paper'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
    </header>
  )
}

export function MessageBar({ message, isError, onDismiss }: { message: string; isError: boolean; onDismiss: () => void }) {
  if (!message) return null
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`my-5 flex items-start justify-between gap-4 rounded-md border p-3 text-sm ${
        isError ? 'border-plastic/50 bg-plastic/10 text-plastic-hot' : 'border-cyan/30 bg-cyan/5 text-cyan'
      }`}
    >
      <span>{message}</span>
      <button onClick={onDismiss} aria-label="Dismiss message" className="shrink-0 text-muted transition hover:text-paper">×</button>
    </div>
  )
}
