import { useContext } from 'react'

import { AdminDataContext } from './AdminDataProvider'

/**
 * Hook to access the admin catalogue state from anywhere in the dashboard.
 *
 * Returns products, categories, loading/error state, refresh function,
 * and helper functions for category/product lookups.
 */
export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData must be used inside <AdminDataProvider>')
  return context
}
