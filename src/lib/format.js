/** Shared formatting + validation helpers. */

/** Formats a number as an Indian-rupee price string. */
export function formatPrice(amount) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '₹0'
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

/** Turns a title into a URL-safe slug. */
export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/** Short, human date for the admin lists. */
export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
}
