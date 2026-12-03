/**
 * Local seed data.
 *
 * Used in two places:
 *  1. As the fallback catalogue when the Supabase environment variables are
 *     not configured (so the design can be previewed before setup).
 *  2. As the source of truth for supabase/02_seed.sql — keep the two in sync.
 *
 * Once Supabase is connected, the public site and admin dashboard read from
 * the database instead. Nothing here is written to the database automatically.
 */

/** Static imagery used by editorial sections + the image fallback. */
export const productImages = {
  hero: '/images/octopus-plushie.jpg',
  story: '/images/customized-flower-bouquet.jpg',
  fallback: '/images/placeholder-crochet.svg',
}

/** Editorial blurbs keyed by category slug (the DB stores name + slug only). */
export const categoryBlurbs = {
  plushies: 'Soft companions, stitched loop by loop.',
  keychains: 'Little bouquets and charms to carry along.',
  'curtain-holders': 'Playful tie-backs for bright windows.',
  'car-holder-charm': 'A handmade charm for your dashboard.',
  'customizable-bouquets': 'Flowers that never wilt, made to order.',
}

const c = (slug, name, minutes) => ({
  id: `seed-cat-${slug}`,
  name,
  slug,
  created_at: new Date(Date.UTC(2026, 0, 1, 9, minutes)).toISOString(),
})

export const seedCategories = [
  c('plushies', 'Plushies', 1),
  c('keychains', 'Keychains', 2),
  c('curtain-holders', 'Curtain holders', 3),
  c('car-holder-charm', 'Car holder / charm', 4),
  c('customizable-bouquets', 'Customizable bouquets', 5),
]

const p = (slug, name, categorySlug, price, description, minutes) => {
  const category = seedCategories.find((item) => item.slug === categorySlug)
  return {
    id: `seed-${slug}`,
    name,
    slug,
    description,
    price,
    category_id: category.id,
    image_url: `/images/${slug}.jpg`,
    availability: 'Available',
    created_at: new Date(Date.UTC(2026, 0, 2, 9, minutes)).toISOString(),
    categories: { id: category.id, name: category.name, slug: category.slug },
  }
}

export const seedProducts = [
  p(
    'octopus-plushie',
    'Octopus plushie',
    'plushies',
    399,
    'A cheerful octopus plushie with softly curled tentacles, crocheted and stuffed entirely by hand. A favourite gift for little ones and desk-side company alike — custom colourways available on request.',
    1,
  ),
  p(
    'customized-flower-bouquet',
    'Customized flower bouquet',
    'keychains',
    129,
    'A pocket-sized crochet bouquet you can personalise — choose the flower, the palette and the finish, and we will stitch it to order. Sweet as a party favour or a small everyday surprise.',
    2,
  ),
  p(
    'small-bouquet',
    'Small bouquet',
    'keychains',
    229,
    'A petite arrangement of crocheted blooms gathered into a neat posy. Lightweight, giftable and made in small batches so each bouquet keeps its own character.',
    3,
  ),
  p(
    'half-moon',
    'Half moon',
    'keychains',
    49,
    'A slim crescent moon charm worked in fine yarn — an easy, understated piece for keys, bags or a gift wrap accent. One of the simplest handmade keepsakes in the edit.',
    4,
  ),
  p(
    'strawberry',
    'Strawberry',
    'keychains',
    59,
    'A plump little strawberry with a leafy calyx, crocheted in bright cotton yarn. Cheerful on a backpack, a purse or a set of keys.',
    5,
  ),
  p(
    'strawberry-daisy-curtain-holder',
    'Strawberry and daisy curtain holder',
    'curtain-holders',
    149,
    'A strawberry and daisy curtain holder that gathers daylight beautifully — a small handmade detail that changes the feel of an entire window.',
    6,
  ),
  p(
    'evil-eye',
    'Evil eye',
    'car-holder-charm',
    119,
    'A classic evil eye charm worked in concentric rounds of blue and white. Made to hang from a dashboard, a mirror or a bag zip.',
    7,
  ),
  p(
    'medium-bouquet-3-flowers',
    'Medium bouquet with 3 flowers',
    'customizable-bouquets',
    450,
    'Three crocheted blooms arranged as a medium bouquet and finished by hand. Colours, flower shapes and wrapping can all be tailored — ideal for birthdays, anniversaries and bulk gifting.',
    8,
  ),
]
