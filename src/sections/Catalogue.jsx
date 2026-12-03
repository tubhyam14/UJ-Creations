import { useEffect, useMemo, useRef } from 'react'
import { Search, X, SearchX, AlertTriangle, RotateCcw } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { useCatalogue } from '../catalogue/CatalogueProvider'

const ALL = 'all'

function SkeletonCard() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="skeleton-block" />
      <div className="card__body">
        <span className="skeleton-line" style={{ width: '35%' }} />
        <span className="skeleton-line" style={{ width: '75%', height: '1.35rem' }} />
        <span className="skeleton-line" style={{ width: '45%' }} />
      </div>
    </div>
  )
}

/**
 * Filterable catalogue: category pills + live text search.
 * Filtering state is owned by the public site so the contents page can drive it.
 */
export default function Catalogue({
  activeCategory,
  setActiveCategory,
  query,
  setQuery,
  onOpenProduct,
  sectionRef,
}) {
  const { products: allProducts, categories, loading, error, refresh } = useCatalogue()
  const filtersRef = useRef(null)

  // Keep the selected pill visible when the row scrolls horizontally.
  useEffect(() => {
    const box = filtersRef.current
    const active = box?.querySelector('.filter.is-active')
    if (!box || !active) return
    const delta =
      active.getBoundingClientRect().left - box.getBoundingClientRect().left
    box.scrollTo({ left: Math.max(0, box.scrollLeft + delta - 16) })
  }, [activeCategory])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return allProducts.filter((product) => {
      const matchesCategory =
        activeCategory === ALL || product.categorySlug === activeCategory
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, query, allProducts])

  const counts = useMemo(() => {
    const map = { [ALL]: allProducts.length }
    categories.forEach((category) => {
      map[category.slug] = allProducts.filter(
        (product) => product.categorySlug === category.slug,
      ).length
    })
    return map
  }, [allProducts, categories])

  const activeLabel =
    activeCategory === ALL
      ? 'All collections'
      : categories.find((category) => category.slug === activeCategory)?.label ??
        'All collections'

  const hasFilters = activeCategory !== ALL || query.trim().length > 0

  const clearAll = () => {
    setActiveCategory(ALL)
    setQuery('')
  }

  return (
    <section
      className="section section--cream"
      id="catalogue"
      aria-labelledby="catalogue-title"
      ref={sectionRef}
    >
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <span className="eyebrow">Catalogue</span>
            <h2 id="catalogue-title">Every piece, in full</h2>
          </div>
          <p className="lede">
            Browse the whole edit or narrow it down by collection. Select any piece to
            see a larger photo, the full description and how to enquire.
          </p>
        </div>

        <div className="catalogue__controls">
          <div className="filters" role="group" aria-label="Filter by collection" ref={filtersRef}>
            <button
              type="button"
              className={`filter${activeCategory === ALL ? ' is-active' : ''}`}
              onClick={() => setActiveCategory(ALL)}
              aria-pressed={activeCategory === ALL}
            >
              All
              <span className="filter__count">{counts[ALL] ?? 0}</span>
            </button>

            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={`filter${activeCategory === category.slug ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(category.slug)}
                aria-pressed={activeCategory === category.slug}
              >
                {category.label}
                <span className="filter__count">{counts[category.slug] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="search">
            <Search className="search__icon" aria-hidden="true" />
            <label className="sr-only" htmlFor="product-search">
              Search products by name
            </label>
            <input
              id="product-search"
              className="search__input"
              type="search"
              value={query}
              placeholder="Search by name…"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search__clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <>
            <p className="catalogue__count" aria-live="polite">
              Loading the latest pieces…
            </p>
            <div className="grid">
              {Array.from({ length: 8 }, (_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          </>
        ) : error ? (
          <div className="empty" role="alert">
            <span className="empty__icon">
              <AlertTriangle aria-hidden="true" />
            </span>
            <h3>The catalogue could not be loaded</h3>
            <p>{error}</p>
            <button type="button" className="btn btn--primary" onClick={refresh}>
              <RotateCcw aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : allProducts.length === 0 ? (
          <div className="empty">
            <span className="empty__icon">
              <SearchX aria-hidden="true" />
            </span>
            <h3>The catalogue is being refreshed</h3>
            <p>
              New pieces are on their way from the studio. Please check back shortly, or
              send us a message on WhatsApp.
            </p>
          </div>
        ) : (
          <>
            <div className="catalogue__meta">
              <p className="catalogue__count">
                Showing <strong>{visible.length}</strong> of {allProducts.length} pieces
              </p>
              <p className="catalogue__active">{activeLabel}</p>
            </div>

            {visible.length > 0 ? (
              <div className="grid">
                {visible.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onOpen={onOpenProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="empty">
                <span className="empty__icon">
                  <SearchX aria-hidden="true" />
                </span>
                <h3>Nothing matches that search</h3>
                <p>
                  Try a different name, or clear the filters to see the full catalogue
                  again.
                </p>
                {hasFilters && (
                  <button type="button" className="btn btn--primary" onClick={clearAll}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
