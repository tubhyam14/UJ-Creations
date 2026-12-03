import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { buildSeedCatalogue } from '../lib/catalogue'
import { isSupabaseConfigured } from '../lib/supabase'
import { fetchCatalogue } from '../services/catalogue'

export const CatalogueContext = createContext(null)

export function useCatalogue() {
  const context = useContext(CatalogueContext)
  if (!context) throw new Error('useCatalogue must be used inside <CatalogueProvider>')
  return context
}

/**
 * Loads the public catalogue from Supabase.
 * When the environment variables are absent it falls back to the bundled seed
 * so the design can be previewed offline — the UI flags this as demo mode.
 */
export function CatalogueProvider({ children }) {
  const [state, setState] = useState(() => ({
    products: [],
    categories: [],
    loading: true,
    error: null,
    demo: !isSupabaseConfigured,
  }))
  const requestRef = useRef(0)

  const load = useCallback(async () => {
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    setState((current) => ({ ...current, loading: true, error: null }))

    if (!isSupabaseConfigured) {
      const catalogue = buildSeedCatalogue()
      setState({ ...catalogue, loading: false, error: null, demo: true })
      return
    }

    try {
      const catalogue = await fetchCatalogue()
      if (requestRef.current !== requestId) return
      setState({ ...catalogue, loading: false, error: null, demo: false })
    } catch (error) {
      if (requestRef.current !== requestId) return
      setState((current) => ({
        ...current,
        loading: false,
        error: error.message || 'The catalogue could not be loaded.',
      }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const value = useMemo(
    () => ({ ...state, refresh: load, isConfigured: isSupabaseConfigured }),
    [state, load],
  )

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>
}
