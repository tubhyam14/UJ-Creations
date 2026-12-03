import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
  X,
} from 'lucide-react'
import { useAdminData } from '../AdminDataProvider'
import { useToast } from '../components/ToastProvider'
import { deleteProduct, setProductAvailability } from '../../services/admin'
import { removeProductImage } from '../../services/storage'
import { formatPrice } from '../../lib/format'
import AdminThumb from '../components/AdminThumb'
import ProductForm from '../components/ProductForm'
import ConfirmDialog from '../components/ConfirmDialog'

const ALL = 'all'

export default function ProductsPage() {
  const { products, categories, loading, error, refresh } = useAdminData()
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(ALL)
  const [availabilityFilter, setAvailabilityFilter] = useState(ALL)
  const [formState, setFormState] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  // "/admin/products?new=1" arrives from the overview quick actions. The form
  // is derived from the URL instead of copied into state by an effect, so it
  // opens on the first render and never re-opens after being dismissed.
  const newRequested = searchParams.get('new') === '1'
  const activeForm = formState ?? (newRequested ? { product: null } : null)

  const closeForm = () => {
    setFormState(null)
    if (newRequested) {
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return products
      .filter((product) => {
        const matchesTerm =
          !term ||
          product.name.toLowerCase().includes(term) ||
          product.slug.toLowerCase().includes(term)
        const matchesCategory =
          categoryFilter === ALL || product.category_id === categoryFilter
        const matchesAvailability =
          availabilityFilter === ALL || product.availability === availabilityFilter
        return matchesTerm && matchesCategory && matchesAvailability
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }, [products, query, categoryFilter, availabilityFilter])

  const hasFilters = query.trim() !== '' || categoryFilter !== ALL || availabilityFilter !== ALL

  const clearFilters = () => {
    setQuery('')
    setCategoryFilter(ALL)
    setAvailabilityFilter(ALL)
  }

  const handleToggle = async (product) => {
    const next = product.availability === 'Available' ? 'Out of Stock' : 'Available'
    setTogglingId(product.id)
    try {
      await setProductAvailability(product.id, next)
      await refresh()
      notify('success', `“${product.name}” is now ${next.toLowerCase()}.`)
    } catch (caught) {
      notify('error', caught.message)
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      await removeProductImage(deleteTarget.image_url)
      await refresh()
      notify('success', `“${deleteTarget.name}” was removed from the catalogue.`)
      setDeleteTarget(null)
    } catch (caught) {
      notify('error', caught.message)
    } finally {
      setDeleting(false)
    }
  }

  const existingSlugs = products
    .filter((product) => product.id !== activeForm?.product?.id)
    .map((product) => product.slug)

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <span className="admin-eyebrow">Catalogue</span>
          <h1>Products</h1>
          <p>
            {loading
              ? 'Loading your pieces…'
              : `${products.length} ${products.length === 1 ? 'piece' : 'pieces'} in the catalogue.`}
          </p>
        </div>
        <div className="admin-page__actions">
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" className={loading ? 'admin-spin' : undefined} />
            Refresh
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={() => setFormState({ product: null })}
          >
            <Plus aria-hidden="true" />
            Add product
          </button>
        </div>
      </header>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <AlertTriangle aria-hidden="true" />
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn--sm admin-btn--ghost" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search aria-hidden="true" />
          <label className="admin-visually-hidden" htmlFor="admin-product-search">
            Search products
          </label>
          <input
            id="admin-product-search"
            type="search"
            value={query}
            placeholder="Search by name…"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="admin-search__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="admin-filter">
          <label className="admin-visually-hidden" htmlFor="admin-category-filter">
            Filter by collection
          </label>
          <select
            id="admin-category-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value={ALL}>All collections</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-filter">
          <label className="admin-visually-hidden" htmlFor="admin-availability-filter">
            Filter by availability
          </label>
          <select
            id="admin-availability-filter"
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
          >
            <option value={ALL}>Any availability</option>
            <option value="Available">Available</option>
            <option value="Out of Stock">Out of stock</option>
          </select>
        </div>

        {hasFilters && (
          <button type="button" className="admin-btn admin-btn--ghost admin-btn--sm" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <ul className="admin-table" aria-label="Loading products">
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index} className="admin-row admin-row--skeleton" aria-hidden="true">
              <span className="skeleton-block admin-thumb" />
              <span className="skeleton-line" style={{ width: '40%' }} />
              <span className="skeleton-line" style={{ width: '70%' }} />
            </li>
          ))}
        </ul>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">
          <span className="admin-empty__icon" aria-hidden="true">
            <SearchX />
          </span>
          <h2>{products.length === 0 ? 'No products yet' : 'Nothing matches those filters'}</h2>
          <p>
            {products.length === 0
              ? 'Add your first piece and it will appear on the public catalogue straight away.'
              : 'Try a different search or clear the filters to see everything.'}
          </p>
          {products.length === 0 ? (
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => setFormState({ product: null })}
            >
              <Plus aria-hidden="true" />
              Add product
            </button>
          ) : (
            <button type="button" className="admin-btn admin-btn--ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="admin-table__head" aria-hidden="true">
            <span>Product</span>
            <span>Collection</span>
            <span>Price</span>
            <span>Availability</span>
            <span className="admin-table__head-end">Actions</span>
          </div>

          <ul className="admin-table">
            {filtered.map((product) => {
              const available = product.availability === 'Available'
              const busy = togglingId === product.id
              return (
                <li key={product.id} className="admin-row">
                  <div className="admin-row__product">
                    <AdminThumb src={product.image_url} alt="" />
                    <div className="admin-row__identity">
                      <strong>{product.name}</strong>
                      <span className="admin-row__slug">/{product.slug}</span>
                    </div>
                  </div>

                  <div className="admin-row__cell">
                    <span className="admin-row__label">Collection</span>
                    <span>{product.categories?.name ?? '—'}</span>
                  </div>

                  <div className="admin-row__cell admin-row__price">
                    <span className="admin-row__label">Price</span>
                    <span>{formatPrice(product.price)}</span>
                  </div>

                  <div className="admin-row__cell admin-row__status">
                    <span className="admin-row__label">Availability</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={available}
                      aria-label={`Toggle availability for ${product.name}`}
                      className={`admin-switch${available ? ' is-on' : ''}`}
                      onClick={() => handleToggle(product)}
                      disabled={busy}
                    >
                      <span className="admin-switch__track" aria-hidden="true">
                        <span className="admin-switch__thumb" />
                      </span>
                      <span className="admin-switch__text">
                        {busy ? (
                          <Loader2 className="admin-spin" aria-hidden="true" />
                        ) : available ? (
                          'Available'
                        ) : (
                          'Out of stock'
                        )}
                      </span>
                    </button>
                  </div>

                  <div className="admin-row__actions">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => setFormState({ product })}
                      aria-label={`Edit ${product.name}`}
                      title="Edit"
                    >
                      <Pencil aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn admin-icon-btn--danger"
                      onClick={() => setDeleteTarget(product)}
                      aria-label={`Delete ${product.name}`}
                      title="Delete"
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {activeForm && (
        <ProductForm
          product={activeForm.product}
          categories={categories}
          existingSlugs={existingSlugs}
          onClose={closeForm}
          onSaved={refresh}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete “${deleteTarget.name}”?`}
          message="This removes the piece and its photo from the public catalogue. This cannot be undone."
          confirmLabel="Delete product"
          busyLabel="Deleting…"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => (deleting ? null : setDeleteTarget(null))}
        />
      )}
    </div>
  )
}
