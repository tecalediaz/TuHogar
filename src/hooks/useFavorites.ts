import { useCallback, useSyncExternalStore } from 'react'

const KEY = 'hougar-guardados'
const listeners = new Set<() => void>()
let cache: string[] | null = null

function read(): string[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cache = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: string[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* modo privado: queda en memoria */
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY: string[] = []

/** Propiedades guardadas (por slug), persistidas en localStorage y sincronizadas entre pestañas. */
export function useFavorites() {
  const slugs = useSyncExternalStore(subscribe, read, () => EMPTY)

  const toggle = useCallback((slug: string) => {
    const current = read()
    write(current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug])
  }, [])

  const has = useCallback((slug: string) => slugs.includes(slug), [slugs])

  return { slugs, has, toggle, count: slugs.length }
}
