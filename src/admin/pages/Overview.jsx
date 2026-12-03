import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Package,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { useAdminData } from '../AdminDataProvider'
import AdminThumb from '../components/AdminThumb'
import { formatDate, formatPrice } from '../../lib/format'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const STATS = [
  { key: 'total', label: 'Total pieces', icon: Package, tone: 'clay' },
  { key: 'available', label: 'Available', icon: CheckCircle2, tone: 'sage' },
  { key: 'out', label: 'Out of stock', icon: AlertTriangle, tone: 'blush' },
  { key: 'categories', label: 'Collections', icon: Layers, tone: 'ink' },
]

export default function Overview() {
  const { products, categories, loading, error, refresh } = useAdminData()

  const available = products.filter((product) => product.availability === 'Available').length
  const counts = {
    total: products.length,
    available,
    out: products.length - available,
    categories: categories.length,
  }
  const recent = [...products]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4)

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <span className="admin-eyebrow">Overview</span>
          <h1>{greeting()}, Utsaah</h1>
          <p>Here is how the catalogue is looking today.</p>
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
          <Link to="/admin/products?new=1" className="admin-btn admin-btn--primary">
            <Plus aria-hidden="true" />
            Add product
          </Link>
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

      <section className="admin-stats" aria-label="Catalogue totals">
        {STATS.map(({ key, label, icon: Icon, tone }) => (
          <article key={key} className={`admin-stat admin-stat--${tone}`}>
            <span className="admin-stat__icon" aria-hidden="true">
              <Icon />
            </span>
            <div>
              <p className="admin-stat__value">{loading ? '—' : counts[key]}</p>
              <p className="admin-stat__label">{label}</p>
            </div>
          </article>
        ))}
      </section>

      <div className="admin-columns">
        <section className="admin-panel" aria-labelledby="admin-recent-title">
          <div className="admin-panel__head">
            <div>
              <h2 id="admin-recent-title">Recently added</h2>
              <p>The newest pieces in the catalogue.</p>
            </div>
            <Link to="/admin/products" className="admin-text-link">
              All products
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <ul className="admin-recent">
              {Array.from({ length: 3 }, (_, index) => (
                <li key={index} className="admin-recent__item">
                  <span className="skeleton-block admin-thumb" aria-hidden="true" />
                  <span className="admin-recent__body">
                    <span className="skeleton-line" style={{ width: '55%' }} />
                    <span className="skeleton-line" style={{ width: '35%' }} />
                  </span>
                </li>
              ))}
            </ul>
          ) : recent.length ? (
            <ul className="admin-recent">
              {recent.map((product) => (
                <li key={product.id} className="admin-recent__item">
                  <AdminThumb src={product.image_url} alt="" />
                  <span className="admin-recent__body">
                    <strong>{product.name}</strong>
                    <small>
                      {product.categories?.name ?? 'Uncategorised'} ·{' '}
                      {formatDate(product.created_at)}
                    </small>
                  </span>
                  <span className="admin-recent__price">{formatPrice(product.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="admin-empty admin-empty--sm">
              <p>No products yet. Add the first piece to get started.</p>
              <Link to="/admin/products?new=1" className="admin-btn admin-btn--primary admin-btn--sm">
                <Plus aria-hidden="true" />
                Add product
              </Link>
            </div>
          )}
        </section>

        <aside className="admin-panel admin-panel--tint" aria-labelledby="admin-quick-title">
          <h2 id="admin-quick-title">Quick actions</h2>
          <p className="admin-panel__lede">
            Keep the shop tidy — add new pieces, refresh prices or reorganise
            collections.
          </p>

          <div className="admin-quick">
            <Link to="/admin/products?new=1" className="admin-quick__link">
              <span className="admin-quick__icon">
                <Plus aria-hidden="true" />
              </span>
              <span>
                <strong>Add a new product</strong>
                <small>Photo, price and description</small>
              </span>
            </Link>
            <Link to="/admin/products" className="admin-quick__link">
              <span className="admin-quick__icon">
                <Package aria-hidden="true" />
              </span>
              <span>
                <strong>Manage availability</strong>
                <small>Mark pieces in or out of stock</small>
              </span>
            </Link>
            <Link to="/admin/categories" className="admin-quick__link">
              <span className="admin-quick__icon">
                <Layers aria-hidden="true" />
              </span>
              <span>
                <strong>Organise collections</strong>
                <small>Add, rename or remove groups</small>
              </span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
