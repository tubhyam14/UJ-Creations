import { categoryBlurbs, productImages, seedCategories, seedProducts } from '../data/seed'

/**
 * Normalises database rows (or seed rows) into the shape the public site uses.
 * Keeping this in one place means components never care whether data came from
 * Supabase or from the bundled demo seed.
 */

export const AVAILABILITY = {
  AVAILABLE: 'Available',
  OUT_OF_STOCK: 'Out of Stock',
}

export function mapProduct(row) {
  const category = row.categories || {}
  const name = row.name || 'Untitled piece'
  const label = category.name || ''

  return {
    id: row.id,
    name,
    slug: row.slug || '',
    description: row.description || '',
    price: Number(row.price) || 0,
    availability: row.availability || AVAILABILITY.AVAILABLE,
    image: row.image_url || productImages.fallback,
    imageUrl: row.image_url || '',
    categoryId: row.category_id || category.id || '',
    categorySlug: category.slug || '',
    categoryLabel: label,
    imageAlt: label
      ? `Handmade crochet ${label.toLowerCase()} — ${name} by UJ CREATIONS`
      : `Handmade crochet piece — ${name} by UJ CREATIONS`,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  }
}

export function mapCategory(row, products = []) {
  const label = row.name || 'Untitled collection'
  return {
    id: row.id,
    name: label,
    label,
    slug: row.slug || '',
    blurb: categoryBlurbs[row.slug] || '',
    count: products.filter((product) => product.categorySlug === row.slug).length,
  }
}

/** Builds the public catalogue from raw rows. */
export function buildCatalogue({ categories = [], products = [] }) {
  const mappedProducts = products.map(mapProduct)
  const mappedCategories = categories.map((row) => mapCategory(row, mappedProducts))
  return { products: mappedProducts, categories: mappedCategories }
}

/** The offline demo catalogue used when Supabase is not configured. */
export function buildSeedCatalogue() {
  return buildCatalogue({ categories: seedCategories, products: seedProducts })
}
