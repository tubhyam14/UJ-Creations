import { WhatsAppIcon } from './Icons'
import { whatsappLink, generalEnquiryMessage } from '../config/site'

/** Persistent enquiry shortcut. Opens WhatsApp with a pre-filled message. */
export default function FloatingWhatsApp() {
  return (
    <div className="fab">
      <span className="fab__label" aria-hidden="true">
        Enquire on WhatsApp
      </span>
      <a
        className="fab__btn"
        href={whatsappLink(generalEnquiryMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire about UJ CREATIONS products on WhatsApp"
      >
        <WhatsAppIcon />
        <span className="sr-only">Enquire on WhatsApp</span>
      </a>
    </div>
  )
}
