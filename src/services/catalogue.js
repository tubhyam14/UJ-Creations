import { supabase } from '../lib/supabase'
import { buildCatalogue } from '../lib/catalogue'

/**
 * Public catalogue reads.
 * Protected by RLS: anonymous visitors can only SELECT.
 */
export async function fetchCatalogue() {
  if (!supabase) throw new Error('Supabase is not configured.')

  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, slug, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('products')
      .select('id, name, slug, description, price, category_id, image_url, availability, created_at, updated_at, categories(id, name, slug)')
      .order('created_at', { ascending: true }),
  ])

  if (categoriesResult.error) throw categoriesResult.error
  if (productsResult.error) throw productsResult.error

  return buildCatalogue({
    categories: categoriesResult.data || [],
    products: productsResult.data || [],
  })
}
