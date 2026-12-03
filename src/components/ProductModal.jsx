import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, Mail, ArrowUpRight } from 'lucide-react'
import ProductImage from './ProductImage'
import { formatPrice } from '../lib/format'
import { site, whatsappLink, productEnquiryMessage } from '../config/site'

/**
 * Product detail dialog.
 * Closes on Escape, on backdrop click and via the close button;
 * focus moves in on open and returns to the trigger on close.
 */
export default function ProductModal({ product, onClose }) {
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const previouslyFocused = useRef(null)

  useEffect(() => {
    previouslyFocused.current = document.activeElement
    closeRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      // Keep focus inside the dialog while it is open.
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused.current?.focus?.()
    }
  }, [onClose])

  if (!product) return null

  const label = product.categoryLabel
  const available = product.availability !== 'Out of Stock'

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        ref={panelRef}
      >
        <button type="button" className="modal__close" onClick={onClose} ref={closeRef}>
          <X aria-hidden="true" />
          <span className="sr-only">Close product details</span>
        </button>

        <div className="modal__grid">
          <div className="modal__media">
            <ProductImage src={product.image} alt={product.imageAlt} eager ratio="4 / 5" />
            <span className="modal__index">Handmade · {label}</span>
          </div>

          <div className="modal__body">
            <div className="modal__top">
              <span className="modal__cat">{label}</span>
              <span className={`badge${available ? '' : ' badge--neutral'}`}>
                {product.availability}
              </span>
            </div>

            <h2 className="modal__title" id="product-modal-title">
              {product.name}
            </h2>

            <div className="modal__price-row">
              <span className="modal__price">{formatPrice(product.price)}</span>
              <span className="modal__unit">per piece</span>
            </div>

            {product.description && (
              <p className="modal__desc">{product.description}</p>
            )}

            <dl className="modal__specs">
              <div className="modal__spec">
                <dt>Collection</dt>
                <dd>{label}</dd>
              </div>
              <div className="modal__spec">
                <dt>Availability</dt>
                <dd>{product.availability}</dd>
              </div>
              <div className="modal__spec">
                <dt>Made</dt>
                <dd>By hand, in small batches</dd>
              </div>
            </dl>

            <div className="modal__actions">
              <a
                className="btn btn--whatsapp btn--block"
                href={whatsappLink(productEnquiryMessage(product))}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enquire on WhatsApp
                <ArrowUpRight aria-hidden="true" />
              </a>
              <a
                className="btn btn--outline"
                href={`mailto:${site.email}?subject=${encodeURIComponent(
                  `Enquiry — ${product.name}`,
                )}&body=${encodeURIComponent(productEnquiryMessage(product))}`}
              >
                <Mail aria-hidden="true" />
                Email
              </a>
            </div>

            <p className="modal__note">
              WhatsApp opens a pre-filled enquiry message — nothing is ordered or paid
              for here. We will reply with availability, customisation options and
              delivery details.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
