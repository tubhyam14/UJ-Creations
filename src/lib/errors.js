/** Turns Supabase errors into messages a shop owner can act on. */

export function describeError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  const message = error.message || ''
  const code = error.code || ''

  if (code === '23505') {
    return 'That name or slug is already in use. Try a slightly different one.'
  }
  if (code === '23503') {
    return 'This collection still has products in it. Move or delete those products first.'
  }
  if (code === '42501' || /row-level security|permission denied/i.test(message)) {
    return 'You do not have permission to do that. Sign in with an authorised account.'
  }
  if (/jwt|token is expired|refresh token/i.test(message)) {
    return 'Your session has expired. Please sign in again.'
  }
  if (/invalid login credentials/i.test(message)) {
    return 'That email and password combination was not recognised.'
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email address before signing in.'
  }
  if (/rate limit|too many requests/i.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (/new row violates check constraint/i.test(message)) {
    return 'Some of the details are not valid. Please check the form and try again.'
  }
  if (/fetch|network|failed to fetch/i.test(message)) {
    return 'Could not reach the server. Check your connection and try again.'
  }
  return message || fallback
}
