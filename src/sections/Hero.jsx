import { ArrowDown } from 'lucide-react'
import ProductImage from '../components/ProductImage'
import { WhatsAppIcon } from '../components/Icons'
import { site, whatsappLink, generalEnquiryMessage } from '../config/site'
import { productImages } from '../data/seed'
import { useCatalogue } from '../catalogue/CatalogueProvider'

const STRIP = [
  'Handmade to order',
  'Small-batch crochet',
  'Custom colours available',
  'Bulk enquiries welcome',
]

const count = (value, loading) => (loading ? '—' : String(value).padStart(2, '0'))

export default function Hero() {
  const { products, categories, loading } = useCatalogue()
  const featured = products[0]

  return (
    <>
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__text">
            <div className="hero__meta">
              <span>Handmade crochet</span>
              <span>Vol. 01 — 2026</span>
            </div>

            <div className="hero__body">
              <span className="eyebrow">The 2026 Collection</span>

              <h1 className="hero__title" id="hero-title">
                UJ Creations
                <em>Crochet, by hand</em>
              </h1>

              <p className="hero__tagline">{site.tagline}</p>

              <p className="hero__copy">
                An edited catalogue of handmade crochet pieces — plushies, little
                bouquets, charms and tie-backs, each one looped, stitched and finished
                by hand in small batches.
              </p>

              <div className="hero__actions">
                <a className="btn btn--primary" href="#catalogue">
                  Explore collection
                  <ArrowDown aria-hidden="true" />
                </a>
                <a
                  className="btn btn--outline"
                  href={whatsappLink(generalEnquiryMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon aria-hidden="true" />
                  Enquire on WhatsApp
                </a>
              </div>

              <div className="hero__stats">
                <div className="stat">
                  <span className="stat__value">{count(products.length, loading)}</span>
                  <span className="stat__label">Pieces</span>
                </div>
                <div className="stat">
                  <span className="stat__value">{count(categories.length, loading)}</span>
                  <span className="stat__label">Collections</span>
                </div>
                <div className="stat">
                  <span className="stat__value">100%</span>
                  <span className="stat__label">Handmade</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero__figure">
            <div className="hero__frame">
              <ProductImage
                className="hero__media"
                src={productImages.hero}
                alt="Handmade crochet octopus plushie from the UJ CREATIONS collection"
                eager
                ratio="4 / 5"
              />
              <span className="hero__chip">Made to order</span>
            </div>
            {featured && (
              <p className="hero__caption">
                <strong>{featured.name}</strong>
                <span>
                  {featured.categoryLabel} · {featured.availability}
                </span>
              </p>
            )}
          </div>
        </div>

        <span className="hero__rail" aria-hidden="true">
          {site.collection}
        </span>
      </section>

      <div className="strip">
        <div className="container strip__inner">
          {STRIP.map((item) => (
            <span className="strip__item" key={item}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
