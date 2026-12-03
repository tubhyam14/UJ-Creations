import { ArrowUpRight } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatPrice } from '../lib/format'

/**
 * Catalogue card. The image and the title are both buttons so the
 * modal is reachable by keyboard without nested interactive elements.
 */
export default function ProductCard({ product, index, onOpen }) {
  const label = product.categoryLabel

  return (
    <article className="card">
      <button
        type="button"
        className="card__media-btn"
        onClick={() => onOpen(product)}
        aria-label={`View details for ${product.name}`}
      >
        <ProductImage
          className="card__media"
          src={product.image}
          alt={product.imageAlt}
          eager={index < 4}
        />
        <span className={`card__badge${product.availability === 'Out of Stock' ? ' card__badge--out' : ''}`}>
          {product.availability}
        </span>
        <span className="card__view">
          View details
          <ArrowUpRight aria-hidden="true" />
        </span>
      </button>

      <div className="card__body">
        <p className="card__cat">{label}</p>
        <h3 className="card__name">
          <button
            type="button"
            className="card__title-btn"
            onClick={() => onOpen(product)}
            aria-label={`View details for ${product.name}`}
          >
            {product.name}
          </button>
        </h3>
        <div className="card__foot">
          <span className="card__price">{formatPrice(product.price)}</span>
          <span
            className={`card__status${product.availability === 'Out of Stock' ? ' card__status--out' : ''}`}
          >
            {product.availability}
          </span>
        </div>
      </div>
    </article>
  )
}
