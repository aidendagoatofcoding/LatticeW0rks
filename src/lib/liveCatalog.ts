import { catalog as defaultCatalog, type Section } from '../data/catalog'

const STORAGE_KEY = 'latticeworks-live-catalog'
const rowId = 'main'
export const emptyCatalog = defaultCatalog

export function getSupabaseConfig() {
  return {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    key: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  }
}

export async function loadCatalog(): Promise<Section[]> {
  const { url, key } = getSupabaseConfig()
  if (url && key) {
    try {
      const response = await fetch(`${url}/rest/v1/store_content?id=eq.${rowId}&select=content`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      })
      if (response.ok) {
        const rows = await response.json()
        if (Array.isArray(rows) && rows[0]?.content) return rows[0].content as Section[]
      }
    } catch { /* use cached/default catalog while offline */ }
  }
  try {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (cached) return JSON.parse(cached) as Section[]
  } catch { /* ignore invalid cache */ }
  return defaultCatalog
}

export async function saveCatalog(content: Section[], token: string) {
  const { url, key } = getSupabaseConfig()
  if (!url || !key) throw new Error('Add your Supabase URL and anon key to the Netlify environment variables first.')
  const response = await fetch(`${url}/rest/v1/store_content?id=eq.${rowId}`, {
    method: 'PATCH',
    headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ content }),
  })
  if (!response.ok) throw new Error((await response.text()) || 'Could not save catalog.')
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(content)) } catch { /* optional cache */ }
}

export async function uploadProductImage(file: File, token: string) {
  const { url, key } = getSupabaseConfig()
  if (!url || !key) throw new Error('Supabase is not configured.')
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.')
  const safeName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
  const response = await fetch(`${url}/storage/v1/object/product-images/${safeName}`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': file.type, 'x-upsert': 'false' }, body: file,
  })
  if (!response.ok) throw new Error((await response.text()) || 'Image upload failed.')
  return `${url}/storage/v1/object/public/product-images/${safeName}`
}
