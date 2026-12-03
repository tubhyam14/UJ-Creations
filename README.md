# UJ CREATIONS — The Handmade Edit, 2026

A premium editorial product catalogue for **UJ CREATIONS**, a handmade crochet
business — plus a private studio dashboard for managing it.

React + Vite · plain CSS · lucide-react · Playfair Display + DM Sans ·
Supabase (Postgres, Auth, Storage) · deployable on Cloudflare Pages.

---

## What is included

**Public catalogue (`/`)**

- Editorial hero, story, collection contents, filterable/searchable product grid,
  product detail modal, custom & bulk order section, footer, WhatsApp enquiry.
- Loads products and collections live from Supabase.
- Proper loading skeletons, empty states and a retry-able error state.
- Light/dark mode, remembered across visits.

**Studio dashboard (`/admin`)**

- Secure email/password sign-in and sign-out.
- Overview with total, available, out-of-stock and collection counts.
- Add, edit and delete products with photo upload and live preview.
- Toggle Available / Out of Stock in one click.
- Add, rename and delete collections.
- Search and filter products; clear success and error notifications.
- Form validation, loading states and confirmation before destructive actions.
- Fully responsive, designed to be usable by a non-technical owner.

The admin is a real, persistent system: every change is written to Supabase and
protected by Row Level Security. It is not a mock.

---

## Run it

Requires Node.js 20.19+ (or 22.12+), which is what Vite 8 needs.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build
npm run lint     # oxlint
```

Without Supabase environment variables the public site runs on the bundled demo
data and `/admin` shows setup instructions. To connect a real project, follow
**[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)** — it covers the SQL files,
the admin account, storage, security and Cloudflare Pages.

```bash
cp .env.example .env.local
# then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

> Only the public anon/publishable key belongs in the frontend. Never put the
> `service_role` key in a `VITE_` variable.

---

## Project map

```
src/
  config/site.js            ← WhatsApp number, email, social links, brand copy
  data/seed.js              ← offline demo data + editorial image paths
  lib/
    supabase.js             ← client (public credentials only) + bucket constants
    catalogue.js            ← maps DB rows → public product/category shape
    format.js               ← price, slug, date helpers
    errors.js               ← friendly messages for Supabase errors
  services/
    catalogue.js            ← public reads
    admin.js                ← product & category writes
    storage.js              ← image upload / validation / cleanup
  auth/AuthProvider.jsx     ← session + admin allow-list check
  catalogue/CatalogueProvider.jsx  ← public data context
  public/PublicSite.jsx     ← customer-facing page
  admin/
    AdminApp.jsx            ← /admin gate + nested routes
    AdminLogin.jsx
    AdminLayout.jsx
    AdminDataProvider.jsx
    pages/                  ← Overview, Products, Collections
    components/             ← modal, confirm dialog, product form, toasts
  components/               ← shared public UI (Navbar, ProductCard, …)
  sections/                 ← Hero, Story, Contents, Catalogue, CustomOrders
  styles/
    tokens.css              ← light + dark design tokens
    admin.css               ← dashboard styles (same tokens)
supabase/
  migrations/
    20261203090000_create_catalogue_schema.sql   ← tables, triggers, RLS, grants (applied with the CLI script)
    20261203090100_seed_catalogue.sql           ← five collections + eight pieces with exact names/prices
    20261203090200_create_product_images_bucket.sql   ← public-read bucket + admin-only upload/replace/delete policies
  grant-admin.sql           ← manual fallback: authorise a specific admin email (run the CLI script instead)
docs/SUPABASE_SETUP.md      ← step-by-step setup & deployment (CLI workflow)
scripts/setup-supabase.sh ← CLI-based setup (links project, applies migrations, grants admin, writes .env.local, verifies)
public/images/              ← product photography + placeholder fallback
```

`BrowserRouter` is used so `/admin` is a real URL. `public/_redirects` provides
the Cloudflare Pages SPA fallback.

---

## Configuration

Open **`src/config/site.js`**:

| Value | What to do |
| --- | --- |
| `whatsappNumber` | Set once; every enquiry link uses it. Empty links fall back to WhatsApp's share picker instead of breaking. |
| `email` | Contact address for email enquiries. |
| `social.instagram` / `.facebook` / `.pinterest` | Paste full profile URLs. Empty values render as non-clickable “coming soon” chips. |

Brand copy, tagline and collection name live in the same file.

---

## Data & the dashboard

The eight original pieces and five collections are defined in
`supabase/02_seed.sql` (the source of truth) and mirrored in the migration
`supabase/migrations/20261203090100_seed_catalogue.sql`. The preferred way to
populate the database is the CLI script:

```bash
./scripts/setup-supabase.sh --project-ref <REF> --admin-email <EMAIL>
```

This applies the migrations, seeds the data and grants the admin account. The
seed data and the DB file must stay in sync — category blurbs remain client-side
in <code>src/data/seed.js</code>.

In the dashboard you can:

- **Add a product** — name, price in INR, collection, description, photo
  (previewed before saving) and availability.
- **Edit** any product, including replacing its photo.
- **Delete** a product, with confirmation.
- **Toggle availability** without opening the form.
- **Manage collections** — add, rename, or delete empty ones.
- **Search and filter** the product list.

Photos are uploaded to the public-read `product-images` bucket; old files are
removed when replaced or deleted.

---

## Security summary

- RLS on `products`, `categories` and `admins`.
- Anonymous visitors can only `SELECT`.
- Only accounts present in `public.admins` may write — enforced by the database,
  not by hiding the route. The `public.is_admin()` function checks the
  allow-list; access is granted by the setup script or the SQL editor.
- Public sign-ups are disabled; admin users are created manually in Supabase.
- No default admin, no hard-coded password.
- The anon key is the only key shipped to the browser.
- Image upload/replace/delete is restricted to admins.
- There is no checkout: every CTA opens a **WhatsApp enquiry** with a pre-filled
  message and the UI says so explicitly. Nothing is ordered or paid for here.
- The setup script (`scripts/setup-supabase.sh`) grants admin access only to the
  explicitly approved email you provide; never the service_role key.

---

## Dark mode

The sun/moon button switches themes. The choice is saved in `localStorage`
(`uj-theme`) and applied before first paint by an inline script in `index.html`,
so there is no flash. First visits follow `prefers-color-scheme`.

Palette values live in `src/styles/tokens.css` (`:root` for light,
`[data-theme='dark']` for dark). The admin dashboard reuses the same tokens, so
it follows the same theme.

---

## Images

Photography in `public/images/` belongs to the brand. Seed rows reference those
local files, so the catalogue looks complete before any uploads. New uploads use
Supabase Storage URLs.

If an image is missing, `ProductImage` (public) and the admin thumbnails fall
back to a tasteful “Photo coming soon” placeholder instead of a broken box.

---

## Deployment

Cloudflare Pages: build command `npm run build`, output directory `dist`, and the
two `VITE_SUPABASE_*` environment variables for both Production and Preview.
Full instructions, including Supabase hardening checks, are in
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).
