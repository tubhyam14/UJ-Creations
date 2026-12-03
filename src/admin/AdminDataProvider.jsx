import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fetchAdminCatalogue } from '../services/admin'
import { describeError } from '../lib/errors'

const AdminDataContext = createContext(null)

/** Shared admin catalogue state, refreshed after every mutation. */
export function AdminDataProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const requestRef = useRef(0)

  const refresh = useCallback(async () => {
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAdminCatalogue()
      if (requestRef.current !== requestId) return
      setProducts(data.products)
      setCategories(data.categories)
    } catch (caught) {
      if (requestRef.current !== requestId) return
      setError(describeError(caught, 'The catalogue could not be loaded.'))
    } finally {
      if (requestRef.current === requestId) setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({
      products,
      categories,
      loading,
      error,
      refresh,
      categoryName: (id) => categories.find((category) => category.id === id)?.name ?? '—',
      productCountFor: (categoryId) =>
        products.filter((product) => product.category_id === categoryId).length,
    }),
    [products, categories, loading, error, refresh],
  )

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData must be used inside <AdminDataProvider>')
  return context
}
