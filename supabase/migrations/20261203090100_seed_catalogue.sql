-- ─────────────────────────────────────────────────────────────
--  UJ CREATIONS · seed data
--
--  Supabase migration 2 of 3. Migrates the original catalogue: five
--  collections and eight pieces, with the exact names and prices from
--  the handmade edit.
--
--  `on conflict do nothing` means this migration will never overwrite
--  products or collections that already exist, including edits made in
--  the admin dashboard or by a previous manual run of the old seed file.
-- ─────────────────────────────────────────────────────────────

insert into public.categories (name, slug, created_at, updated_at)
values
  ('Plushies',              'plushies',              '2026-01-01T09:01:00Z', '2026-01-01T09:01:00Z'),
  ('Keychains',             'keychains',             '2026-01-01T09:02:00Z', '2026-01-01T09:02:00Z'),
  ('Curtain holders',       'curtain-holders',       '2026-01-01T09:03:00Z', '2026-01-01T09:03:00Z'),
  ('Car holder / charm',    'car-holder-charm',      '2026-01-01T09:04:00Z', '2026-01-01T09:04:00Z'),
  ('Customizable bouquets', 'customizable-bouquets', '2026-01-01T09:05:00Z', '2026-01-01T09:05:00Z')
on conflict (slug) do nothing;

insert into public.products
  (name, slug, description, price, category_id, image_url, availability, created_at, updated_at)
select
  v.name,
  v.slug,
  v.description,
  v.price,
  c.id,
  v.image_url,
  'Available',
  v.created_at,
  v.created_at
from (
  values
    (
      'Octopus plushie'::text,
      'octopus-plushie'::text,
      'A cheerful octopus plushie with softly curled tentacles, crocheted and stuffed entirely by hand. A favourite gift for little ones and desk-side company alike — custom colourways available on request.'::text,
      399.00::numeric,
      'plushies'::text,
      '/images/octopus-plushie.jpg'::text,
      '2026-01-02T09:01:00Z'::timestamptz
    ),
    (
      'Customized flower bouquet',
      'customized-flower-bouquet',
      'A pocket-sized crochet bouquet you can personalise — choose the flower, the palette and the finish, and we will stitch it to order. Sweet as a party favour or a small everyday surprise.',
      129.00,
      'keychains',
      '/images/customized-flower-bouquet.jpg',
      '2026-01-02T09:02:00Z'
    ),
    (
      'Small bouquet',
      'small-bouquet',
      'A petite arrangement of crocheted blooms gathered into a neat posy. Lightweight, giftable and made in small batches so each bouquet keeps its own character.',
      229.00,
      'keychains',
      '/images/small-bouquet.jpg',
      '2026-01-02T09:03:00Z'
    ),
    (
      'Half moon',
      'half-moon',
      'A slim crescent moon charm worked in fine yarn — an easy, understated piece for keys, bags or a gift wrap accent. One of the simplest handmade keepsakes in the edit.',
      49.00,
      'keychains',
      '/images/half-moon.jpg',
      '2026-01-02T09:04:00Z'
    ),
    (
      'Strawberry',
      'strawberry',
      'A plump little strawberry with a leafy calyx, crocheted in bright cotton yarn. Cheerful on a backpack, a purse or a set of keys.',
      59.00,
      'keychains',
      '/images/strawberry.jpg',
      '2026-01-02T09:05:00Z'
    ),
    (
      'Strawberry and daisy curtain holder',
      'strawberry-daisy-curtain-holder',
      'A strawberry and daisy curtain holder that gathers daylight beautifully — a small handmade detail that changes the feel of an entire window.',
      149.00,
      'curtain-holders',
      '/images/strawberry-daisy-curtain-holder.jpg',
      '2026-01-02T09:06:00Z'
    ),
    (
      'Evil eye',
      'evil-eye',
      'A classic evil eye charm worked in concentric rounds of blue and white. Made to hang from a dashboard, a mirror or a bag zip.',
      119.00,
      'car-holder-charm',
      '/images/evil-eye.jpg',
      '2026-01-02T09:07:00Z'
    ),
    (
      'Medium bouquet with 3 flowers',
      'medium-bouquet-3-flowers',
      'Three crocheted blooms arranged as a medium bouquet and finished by hand. Colours, flower shapes and wrapping can all be tailored — ideal for birthdays, anniversaries and bulk gifting.',
      450.00,
      'customizable-bouquets',
      '/images/medium-bouquet-3-flowers.jpg',
      '2026-01-02T09:08:00Z'
    )
) as v (name, slug, description, price, category_slug, image_url, created_at)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;
