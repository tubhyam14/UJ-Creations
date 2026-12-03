import { ArrowUpRight } from 'lucide-react'
import {
  InstagramIcon,
  FacebookIcon,
  PinterestIcon,
} from './Icons'
import { site, whatsappLink, generalEnquiryMessage } from '../config/site'
import { useCatalogue } from '../catalogue/CatalogueProvider'

const SOCIAL = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'pinterest', label: 'Pinterest', Icon: PinterestIcon },
]

const year = new Date().getFullYear()

export default function Footer({ onSelectCategory }) {
  const { categories } = useCatalogue()

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <span className="footer__wordmark">{site.name}</span>
            <p className="footer__tagline">{site.tagline}</p>
            <p className="footer__collection">{site.collection}</p>
          </div>

          <div className="footer__col">
            <h3>Collections</h3>
            <ul className="footer__list">
              {categories.map((category) => (
                <li key={category.slug}>
                  <button type="button" onClick={() => onSelectCategory(category.slug)}>
                    {category.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3>Explore</h3>
            <ul className="footer__list">
              <li>
                <a href="#story">Our story</a>
              </li>
              <li>
                <a href="#collections">Contents</a>
              </li>
              <li>
                <a href="#catalogue">Full catalogue</a>
              </li>
              <li>
                <a href="#custom-orders">Custom orders</a>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h3>Enquiries</h3>
            <div className="footer__contact">
              <a className="footer__mail" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              <a
                className="btn btn--light btn--sm"
                href={whatsappLink(generalEnquiryMessage)}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp us
                <ArrowUpRight aria-hidden="true" />
              </a>
              <div className="social">
                {SOCIAL.map(({ key, label, Icon }) => {
                  const url = site.social[key]
                  if (!url) {
                    return (
                      <span
                        key={key}
                        className="social__pending"
                        title={`Add your ${label} link in src/config/site.js`}
                      >
                        <Icon aria-hidden="true" />
                        {label}
                      </span>
                    )
                  }
                  return (
                    <a
                      key={key}
                      className="social__link"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${site.name} on ${label}`}
                    >
                      <Icon aria-hidden="true" />
                      {label}
                    </a>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            © {year} {site.name} · All pieces handmade
          </span>
          <span>
            <strong>Enquiries only</strong> — messages open a conversation, no order is
            placed on this site.
          </span>
        </div>
      </div>
    </footer>
  )
}
