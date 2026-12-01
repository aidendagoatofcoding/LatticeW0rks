import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import type { Product, Section } from '../data/catalog'
import { catalogProducts, formatPrice } from '../data/catalog'
import { emptyCatalog, getSupabaseConfig, loadCatalog, saveCatalog, uploadProductImage } from '../lib/liveCatalog'
import { AdminLogin, AdminHeader, MessageBar } from '../components/admin/AdminChrome'
import { OverviewTab } from '../components/admin/OverviewTab'
import { ProductsTab } from '../components/admin/ProductsTab'
import { SectionsTab } from '../components/admin/SectionsTab'

export const Route = createFileRoute('/admin')({ component: AdminPage })

export type Tab = 'overview' | 'products' | 'sections'

const blankProduct = (): Product => ({ id: '', name: '', price: 0, description: '', max: 5 })

function AdminPage() {
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sections, setSections] = useState<Section[]>(emptyCatalog)
  const [tab, setTab] = useState<Tab>('overview')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [loading, setLoading] = useState(false)
  const config = getSupabaseConfig()

  useEffect(() => {
    const saved = sessionStorage.getItem('lw-admin-token')
    if (saved) setToken(saved)
  }, [])

  useEffect(() => {
    if (!token) return
    setLoading(true)
    loadCatalog()
      .then((next) => { setSections(next); setDirty(false) })
      .catch(() => setMessage('Could not load the catalog. Check your connection and refresh.'))
      .finally(() => setLoading(false))
  }, [token])

  async function login(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true); setMessage('')
    try {
      if (!config.url || !config.key) throw new Error('Admin is not configured yet. Add the Supabase URL and anon key, then redeploy.')
      const res = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: config.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.msg || data.message || 'Login failed.')
      setToken(data.access_token)
      sessionStorage.setItem('lw-admin-token', data.access_token)
      setPassword('')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Login failed.')
    } finally {
      setBusy(false)
    }
  }

  function signOut() {
    sessionStorage.removeItem('lw-admin-token')
    setToken('')
    setSections(emptyCatalog)
    setTab('overview')
  }

  async function persist(next: Section[], note = 'Saved. The public storefront shows the update on refresh.') {
    setBusy(true); setMessage('')
    try {
      await saveCatalog(next, token)
      setSections(next)
      setDirty(false)
      setMessage(note)
    } catch (e) {
      setSections(sections)
      setIsError(true)
      setMessage(e instanceof Error ? e.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  const products = useMemo(() => catalogProducts(sections), [sections])
  const stats = {
    sections: sections.length,
    products: products.length,
    withImages: products.filter((p) => p.image).length,
    unpriced: products.filter((p) => p.price === null).length,
    lastUpdated: sections.length ? new Date().toLocaleString() : '',
  }

  if (!token) {
    return (
      <AdminLogin
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        onSubmit={login} busy={busy} message={message}
      />
    )
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-10 sm:px-8">
      <AdminHeader
        active={tab}
        onTab={setTab}
        onSignOut={signOut}
        busy={busy}
        dirty={dirty}
        loading={loading}
        productCount={stats.products}
        sectionCount={stats.sections}
      />
      <MessageBar message={message} isError={isError} onDismiss={() => { setMessage(''); setIsError(false) }} />

      {tab === 'overview' && (
        <OverviewTab
          sections={sections}
          stats={stats}
          busy={busy}
          onGoTo={(t, sectionId) => { setTab(t); if (sectionId) sessionStorage.setItem('lw-admin-section', sectionId) }}
        />
      )}
      {tab === 'products' && (
        <ProductsTab
          sections={sections}
          persist={persist}
          busy={busy}
          setDirty={() => setDirty(true)}
          notify={(m, e) => { setMessage(m); setIsError(!!e) }}
        />
      )}
      {tab === 'sections' && (
        <SectionsTab
          sections={sections}
          persist={persist}
          busy={busy}
        />
      )}
    </main>
  )
}

export { blankProduct }
