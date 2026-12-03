import { useContext } from 'react'

import { CatalogueContext } from './CatalogueProvider'

/**
 * Hook to access the public catalogue state from anywhere in the app.
 *
 * Returns the current products, categories, loading/error state,
 * plus a refresh function and whether Supabase is configured.
 */
export function useCatalogue() {
  const context = useContext(CatalogueContext)
  if (!context) throw new Error('useCatalogue must be used inside <CatalogueProvider>')
  return context
}
