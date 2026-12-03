import { useEffect, useState } from 'react'
import { Menu, X, MessageCircle, ArrowUpRight } from 'lucide-react'
import { BrandMark } from './Icons'
import ThemeToggle from './ThemeToggle'
import { site, whatsappLink, generalEnquiryMessage } from '../config/site'

const LINKS = [
  { href: '#story', label: 'Our Story' },
  { href: '#collections', label: 'Collections' },
  { href: '#catalogue', label: 'Catalogue' },
  { href: '#custom-orders', label: 'Custom Orders' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the link of whichever section is currently in view.
  useEffect(() => {
    const targets = LINKS.map((link) => document.getElementById(link.href.slice(1))).filter(
      Boolean,
    )
    if (!targets.length || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav__inner">
        <a className="nav__brand" href="#top" onClick={close} aria-label={`${site.name} — back to top`}>
          <BrandMark />
          <span className="nav__wordmark">
            <span className="nav__name">{site.name}</span>
          </span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((link) => {
            const id = link.href.slice(1)
            return (
              <a
                key={link.href}
                className={`nav__link${activeSection === id ? ' is-active' : ''}`}
                href={link.href}
                aria-current={activeSection === id ? 'location' : undefined}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="nav__actions">
          <ThemeToggle />

          <a
            className="btn btn--outline btn--sm nav__cta"
            href={whatsappLink(generalEnquiryMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Enquire
            <MessageCircle />
          </a>

          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      {open && (
        <div className="nav__mobile" id="mobile-menu">
          <div className="container nav__mobile-inner">
            {LINKS.map((link, index) => (
              <a
                key={link.href}
                className="nav__mobile-link"
                href={link.href}
                onClick={close}
              >
                {link.label}
                <span>{String(index + 1).padStart(2, '0')}</span>
              </a>
            ))}
            <div className="nav__mobile-actions">
              <a
                className="btn btn--primary btn--block"
                href={whatsappLink(generalEnquiryMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
              >
                Enquire on WhatsApp
                <ArrowUpRight />
              </a>
              <a className="btn btn--outline btn--block" href={`mailto:${site.email}`} onClick={close}>
                {site.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
