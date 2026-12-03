import { createClient } from '@supabase/supabase-js'

/**
 * Supabase browser client.
 *
 * Only public credentials live here: the URL and the anon/publishable key.
 * The anon key is safe to ship because every table is protected by Row Level
 * Security (see supabase/01_schema.sql). The service_role key must never be
 * used in the frontend.
 */
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const key = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim()

export const isSupabaseConfigured = Boolean(url && key)

function createSupabaseClient() {
  if (!isSupabaseConfigured) return null
  try {
    return createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  } catch (error) {
    console.error('[supabase] could not create client:', error.message)
    return null
  }
}

/** `null` when the environment variables are missing (demo mode). */
export const supabase = createSupabaseClient()

export const STORAGE_BUCKET = 'product-images'
export const PRODUCT_IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const PRODUCT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
