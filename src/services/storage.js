import {
  PRODUCT_IMAGE_MAX_BYTES,
  PRODUCT_IMAGE_TYPES,
  STORAGE_BUCKET,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase'
import { describeError } from '../lib/errors'

/** Client-side pre-flight checks — the bucket enforces the same limits. */
export function validateImageFile(file) {
  if (!file) return 'Choose a photo to upload.'
  if (!PRODUCT_IMAGE_TYPES.includes(file.type)) {
    return 'Please use a JPG, PNG, WebP or AVIF image.'
  }
  if (file.size > PRODUCT_IMAGE_MAX_BYTES) {
    return 'That photo is larger than 5 MB. Please use a smaller file.'
  }
  return null
}

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

function extensionFor(file) {
  return EXTENSIONS[file.type] ?? 'jpg'
}

/** Uploads a photo and returns its public URL + storage path. */
export async function uploadProductImage(file, userId) {
  if (!isSupabaseConfigured) throw new Error('Image uploads need Supabase to be configured.')

  const problem = validateImageFile(file)
  if (problem) throw new Error(problem)

  const folder = userId || 'shared'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const path = `${folder}/${unique}.${extensionFor(file)}`

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type,
  })
  if (error) throw new Error(describeError(error, 'The photo could not be uploaded.'))

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
  return { path, publicUrl: data.publicUrl }
}

/** Extracts the storage path from a public URL, if it belongs to our bucket. */
export function storagePathFromUrl(url) {
  if (!url || typeof url !== 'string') return null
  const marker = `/object/public/${STORAGE_BUCKET}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length).split('?')[0])
}

/** Best-effort cleanup of a replaced or deleted photo. Never throws. */
export async function removeProductImage(url) {
  const path = storagePathFromUrl(url)
  if (!path || !isSupabaseConfigured) return
  try {
    await supabase.storage.from(STORAGE_BUCKET).remove([path])
  } catch {
    /* a stale file is not worth interrupting the owner's work */
  }
}
