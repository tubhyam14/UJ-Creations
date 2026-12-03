import { ArrowUpRight, Mail, Info } from 'lucide-react'
import { WhatsAppIcon } from '../components/Icons'
import { site, whatsappLink } from '../config/site'

const STEPS = [
  {
    title: 'Tell us what you have in mind',
    copy: 'Share the piece, the colours and the quantity — a photo or a mood board helps.',
  },
  {
    title: 'We confirm details and price',
    copy: 'You get a clear quote, a timeline and the customisation options available.',
  },
  {
    title: 'Handmade, then handed over',
    copy: 'Once you approve, the piece is crocheted and prepared for delivery.',
  },
]

export default function CustomOrders() {
  const subject = encodeURIComponent('Custom / bulk order enquiry — UJ CREATIONS')
  const body = encodeURIComponent(
    'Hi UJ CREATIONS,\n\nI would like to enquire about a custom or bulk order.\n\nPiece / idea:\nQuantity:\nColours:\nDeadline (if any):\n\nThank you!',
  )

  return (
    <section className="section" id="custom-orders" aria-labelledby="orders-title">
      <div className="container">
        <div className="orders__panel">
          <div className="orders__body">
            <span className="eyebrow">Custom &amp; bulk</span>
            <h2 id="orders-title">Looking for something made just for you?</h2>
            <p>
              Almost anything in the catalogue can be reworked — different colours,
              sizes, quantities or an entirely new piece. We also take bulk and gifting
              orders for events, return gifts and small businesses.
            </p>

            <div className="orders__actions">
              <a
                className="btn btn--whatsapp"
                href={whatsappLink(
                  'Hi UJ CREATIONS! I would like to enquire about a custom or bulk order.',
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon aria-hidden="true" />
                Start an enquiry
                <ArrowUpRight aria-hidden="true" />
              </a>
              <a className="btn btn--outline" href={`mailto:${site.email}?subject=${subject}&body=${body}`}>
                <Mail aria-hidden="true" />
                Email us
              </a>
            </div>

            <a className="orders__mail" href={`mailto:${site.email}`}>
              <Mail aria-hidden="true" />
              {site.email}
            </a>

            <p className="orders__fineprint">
              <Info aria-hidden="true" />
              Enquiries start a conversation — no payment is taken and no order is
              placed through this website.
            </p>
          </div>

          <ol className="steps">
            {STEPS.map((step, index) => (
              <li className="step" key={step.title}>
                <span className="step__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
