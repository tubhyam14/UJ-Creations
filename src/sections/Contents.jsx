import { ArrowRight } from 'lucide-react'
import { useCatalogue } from '../catalogue/CatalogueProvider'

/**
 * Editorial contents page: the collections with live counts.
 * Selecting a row filters the catalogue and scrolls to it.
 */
export default function Contents({ onSelectCategory }) {
  const { categories, products, loading } = useCatalogue()

  return (
    <section className="section" id="collections" aria-labelledby="contents-title">
      <div className="container">
        <div className="contents__head">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <span className="eyebrow">Contents</span>
            <h2 id="contents-title">The Handmade Edit, 2026</h2>
            <p className="lede">
              {loading
                ? 'Gathering the latest pieces from the studio…'
                : `${categories.length} ${
                    categories.length === 1 ? 'collection' : 'collections'
                  }, ${products.length} ${
                    products.length === 1 ? 'piece' : 'pieces'
                  } — everything currently in the edit. Choose a collection to jump straight to it in the catalogue.`}
            </p>
          </div>

          <div className="contents__stats">
            <div className="stat">
              <span className="stat__value">
                {loading ? '—' : String(products.length).padStart(2, '0')}
              </span>
              <span className="stat__label">Pieces</span>
            </div>
            <div className="stat">
              <span className="stat__value">
                {loading ? '—' : String(categories.length).padStart(2, '0')}
              </span>
              <span className="stat__label">Collections</span>
            </div>
          </div>
        </div>

        <ul className="contents__list">
          {loading
            ? Array.from({ length: 3 }, (_, index) => (
                <li key={`skeleton-${index}`}>
                  <div className="contents__row contents__row--skeleton" aria-hidden="true">
                    <span className="contents__num">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="contents__label">
                      <span className="skeleton-line" style={{ width: '8rem' }} />
                      <span className="skeleton-line" style={{ width: '13rem' }} />
                    </span>
                  </div>
                </li>
              ))
            : categories.map((category, index) => (
                <li key={category.slug}>
                  <button
                    type="button"
                    className="contents__row"
                    onClick={() => onSelectCategory(category.slug)}
                  >
                    <span className="contents__num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="contents__label">
                      {category.label}
                      {category.blurb && (
                        <span className="contents__blurb">{category.blurb}</span>
                      )}
                    </span>

                    <span className="contents__right">
                      <span className="contents__count">
                        {category.count} {category.count === 1 ? 'piece' : 'pieces'}
                      </span>
                      <span className="contents__arrow" aria-hidden="true">
                        <ArrowRight />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
        </ul>
      </div>
    </section>
  )
}
