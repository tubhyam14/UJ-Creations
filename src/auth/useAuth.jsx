import { useContext } from 'react'

import { AuthContext } from './AuthProvider'

/**
 * Hook to access the authentication state from anywhere in the app.
 *
 * Returns the configured status, session, user, isAdmin flag,
 * loading state, and sign-in/sign-out functions.
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
