import { supabase } from '../lib/supabase'
import { describeError } from '../lib/errors'

/**
 * Admin data access.
 * Every call runs with the signed-in user's JWT, so RLS decides what is
 * allowed. Nothing here can escalate privileges on its own.
 */

const PRODUCT_SELECT =
  'id, name, slug, description, price, category_id, image_url, availability, created_at, updated_at, categories(id, name, slug)'

function unwrap({ data, error }) {
  if (error) throw new Error(describeError(error))
  return data
}

export async function fetchAdminCatalogue() {
  if (!supabase) throw new Error('Supabase is not configured.')

  const [products, categories] = await Promise.all([
    supabase.from('products').select(PRODUCT_SELECT).order('created_at', { ascending: true }),
    supabase.from('categories').select('id, name, slug, created_at').order('created_at', { ascending: true }),
  ])

  return {
    products: unwrap(products) || [],
    categories: unwrap(categories) || [],
  }
}

export async function createProduct(payload) {
  const result = await supabase
    .from('products')
    .insert(payload)
    .select(PRODUCT_SELECT)
    .single()
  return unwrap(result)
}

export async function updateProduct(id, payload) {
  const result = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select(PRODUCT_SELECT)
    .single()
  return unwrap(result)
}

export async function deleteProduct(id) {
  const result = await supabase.from('products').delete().eq('id', id)
  return unwrap(result)
}

export async function setProductAvailability(id, availability) {
  const result = await supabase
    .from('products')
    .update({ availability })
    .eq('id', id)
    .select(PRODUCT_SELECT)
    .single()
  return unwrap(result)
}

export async function createCategory({ name, slug }) {
  const result = await supabase
    .from('categories')
    .insert({ name, slug })
    .select('id, name, slug, created_at')
    .single()
  return unwrap(result)
}

export async function updateCategory(id, { name, slug }) {
  const result = await supabase
    .from('categories')
    .update({ name, slug })
    .eq('id', id)
    .select('id, name, slug, created_at')
    .single()
  return unwrap(result)
}

export async function deleteCategory(id) {
  const result = await supabase.from('categories').delete().eq('id', id)
  return unwrap(result)
}
