import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { describeError } from '../lib/errors'

const AuthContext = createContext(null)

/**
 * Admin authentication.
 *
 * Security model:
 *  - Supabase Auth verifies the password and issues a short-lived JWT.
 *  - `isAdmin` is checked against the `admins` allow-list table (readable only
 *    for your own row). This is a UI convenience — every write is *also*
 *    checked by Row Level Security on the server, so hiding the dashboard is
 *    never the only line of defence.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [booting, setBooting] = useState(Boolean(supabase))
  // { userId, isAdmin } for the account whose allow-list row was checked.
  const [adminStatus, setAdminStatus] = useState(null)

  useEffect(() => {
    if (!supabase) return undefined

    let cancelled = false

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setSession(data.session ?? null)
      setBooting(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user?.id

  useEffect(() => {
    if (!supabase || !userId) return undefined

    let cancelled = false

    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('[auth] admin check failed:', error.message)
        setAdminStatus({ userId, isAdmin: !error && Boolean(data) })
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw new Error(describeError(error))
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error && !/session/i.test(error.message)) {
      throw new Error(describeError(error))
    }
  }, [])

  // `ready` waits until the current session's allow-list row is known.
  const adminChecked = !userId || adminStatus?.userId === userId
  const isAdmin = Boolean(
    userId && adminStatus?.userId === userId && adminStatus.isAdmin,
  )

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user: session?.user ?? null,
      isAdmin,
      loading: booting,
      ready: !booting && adminChecked,
      signIn,
      signOut,
    }),
    [session, isAdmin, booting, adminChecked, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
