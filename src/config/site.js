
export const site = {
  name: 'UJ CREATIONS',
  tagline: 'Handmade with love, one loop at a time.',
  collection: 'The Handmade Edit — 2026',

  /** Replace with the real WhatsApp number (digits only, with country code). */
  whatsappNumber: '918482051080',

  email: 'jainutsaah1016@gmail.com',

  social: {

    instagram: '',

    facebook: '',

    pinterest: '',
  },

  footerNote: 'Every piece is crocheted by hand in small batches. No two are ever quite the same.',
}

/**
 * Builds a WhatsApp deep link.
 * With no recipient configured it falls back to WhatsApp's share link,
 * so the control always works and never invents a phone number.
 */
export function whatsappLink(message) {
  const text = encodeURIComponent(message)
  const number = String(site.whatsappNumber || '').replace(/\D/g, '')
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`
}

/** Standard enquiry message for a specific product. */
export function productEnquiryMessage(product) {
  return `Hi UJ CREATIONS! I'm interested in the "${product.name}" (${product.category}) priced at ₹${product.price}. Is it still available?`
}

/** General enquiry message used by the floating button and custom-order section. */
export const generalEnquiryMessage = `Hi UJ CREATIONS! I'd like to know more about your handmade crochet collection.`
