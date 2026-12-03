# Supabase setup — CLI workflow (recommended)

The site runs on its own with the bundled demo data, but the admin dashboard and
live catalogue need a Supabase project. The recommended way to get set up is the
**CLI setup script** — it links the project, applies the database migrations,
grants one explicitly approved admin account, writes the frontend environment
variables, and verifies the connection.

If you prefer the manual SQL-editor approach, the traditional steps are also
documented below. The CLI script follows the same order and is idempotent.

---

## 0. Before you start

- A free [Supabase](https://supabase.com) account.
- Node.js 20.19+ (or 22.12+), which is what Vite 8 needs.
- About 10 minutes.

**Install the CLI** (once, globally):

```bash
npm install --global supabase    # or: brew install supabase/tap/supabase
```

Then, from the project root:

```bash
./scripts/setup-supabase.sh
```

The script is interactive but accepts flags for automation (see the script's
help with `./scripts/setup-supabase.sh --help`).

---

## 1. Run the CLI setup script (recommended)

From the project root:

```bash
./scripts/setup-supabase.sh
```

The script will:

1. **Check the Supabase CLI** is installed and new enough (`db query --file` support).
2. **Sign in** (opens a browser; you can also set `SUPABASE_ACCESS_TOKEN`).
3. **Initialise** the local `supabase/` directory if it isn't already.
4. **Ask for your project reference** (20 lowercase letters, or a full dashboard URL).
5. **Link** the project to this repository (`supabase link --project-ref <ref>`).
6. **Apply the three migrations** (schema, seed, storage bucket) — safely, idempotently,
   never resetting or deleting remote data.
7. **Grant one admin account** — the script will ask for an email address. The
   corresponding Auth user must already exist in `Authentication → Users` (with a
   strong password and Auto Confirm). If the user doesn't exist, the script pauses
   and shows instructions; re-run after creating the user.
8. **Write `.env.local`** with the public anon/publishable key and project URL.
   The script never writes a `service_role` / secret key.
9. **Verify** the database structure, Row Level Security, storage bucket and the
   public catalogue (anonymous `SELECT` works).
10. Print a summary and list the manual dashboard steps that remain.

> **Safety:** The script never calls `supabase db reset`, never drops/truncates
> remote data, and never asks for or prints the `service_role` key. Migration
> files use `if not exists`, `on conflict do nothing`, and conditional policy
> drops — they are safe to re-apply.

---

## 2. Manual SQL-editor steps (traditional)

If you don't want to use the CLI script, follow these steps in the Supabase
SQL Editor (run each file as a complete script, in order).

### 2.1 Run the schema migration (`01_schema.sql`)

Open **SQL Editor → New query** and paste the entire contents of
`supabase/01_schema.sql`. This creates:

- `categories`, `products` and `admins` tables
- Triggers for `updated_at`
- The `public.is_admin()` security definer function
- Row Level Security policies:
  - Anonymous visitors may `SELECT` from `products` and `categories`
  - Authenticated users who are in the `admins` allow-list may `INSERT`,
    `UPDATE`, `DELETE` products and categories
  - Admins may read their own row in `admins`
- Schema grants (`usage`, `select`, `insert`, `update`, `delete`)

It is safe to run again: all statements are `if not exists`, `drop policy …
create policy`, etc.

### 2.2 Seed the catalogue (`02_seed.sql`)

Run `supabase/02_seed.sql` (or the equivalent migration
`supabase/migrations/20261203090100_seed_catalogue.sql`). This inserts the five
collections and the eight original pieces with their exact names and prices.

`on conflict (slug) do nothing` means re-running will never overwrite edits made
in the admin dashboard.

### 2.3 Storage bucket (`03_storage.sql`)

Run `supabase/03_storage.sql`. This creates:

- The `product-images` bucket (public‑read, 5 MB limit, JPG/PNG/WebP/AVIF)
- Policies: public can read; only admins may upload, update or delete

### 2.4 Authorise an admin account (`04_grant_admin.sql`)

1. **Create the Auth user** first:
   - Go to **Authentication → Users → Add user**.
   - Enter the owner's email and a strong password.
   - Tick **Auto Confirm User** (or send an invite and have them confirm).
2. **Grant admin access**:
   - Open `supabase/04_grant_admin.sql`.
   - Replace `owner@example.com` with the exact email you just created.
   - Run it in the SQL Editor.
   - The final `select` lists every authorised admin. A row means access is granted.
3. **Repeat** for any additional staff member. To revoke access, delete their
   row from `public.admins` (the Auth account can stay; it simply cannot write).

> **Important:** The script never creates Auth users or sets passwords. That must
> be done manually in the Dashboard. The grant SQL will raise an error if the
> provided email does not match an existing Auth user.

### 2.5 Disable public sign-ups

1. Go to **Authentication → Sign In / Providers → Email**.
2. Turn **off** *Allow new users to sign up*.
3. Save.

The dashboard is now invitation-only.

### 2.6 Connect the frontend

1. **Project Settings → API**. Copy the **Project URL** and the **anon / publishable** key.
2. Create `.env.local` in the project root:

```bash
cp .env.example .env.local
```

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...your-public-anon-key
```

> **Never** put the `service_role` / secret key in a `VITE_` variable. Anything
> prefixed with `VITE_` is bundled into the browser. The anon key is safe only
> because RLS protects every table.

3. Restart the dev server (`npm run dev`) and open
   [http://localhost:5173/admin](http://localhost:5173/admin).

4. Add the production domain to **Authentication → URL Configuration → Site URL**
   and redirect URLs.

### 2.7 Storage

- **Bucket:** `product-images`
- **Public read:** yes (the catalogue needs stable image URLs)
- **Write:** only authenticated users for whom `public.is_admin()` is true
- **Limits:** 5 MB per file; JPG, PNG, WebP or AVIF
- Uploads are stored as `<user-id>/<timestamp>-<random>.<ext>` and the public
  URL is saved in `products.image_url`. Replacing a photo removes the old file
  after the database update succeeds.

---

## 3. Deploy to Cloudflare Pages

1. Push the project to GitHub/GitLab (or use **Direct Upload**).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages**.
3. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Environment variables** (Production *and* Preview):

| Name               | Value                              |
| ------------------ | -----------------------------------|
| `VITE_SUPABASE_URL` | your project URL                   |
| `VITE_SUPABASE_ANON_KEY` | your anon / publishable key   |

5. Deploy. Environment variable changes require a new deployment.
6. `public/_redirects` is already included:

```
* /index.html 200
```

This makes deep links such as `/admin` work instead of returning a 404.

Add the production domain to **Authentication → URL Configuration → Site URL**
and redirect URLs.

---

## 4. Security model

| Who | Products | Categories | `admins` | Storage |
| --- | --- | --- | --- | --- |
| Anonymous visitor | read | read | no access | read files |
| Signed in, not on allow-list | read | read | own row only | read files |
| Signed in + on allow-list | read / create / update / delete | read / create / update / delete | own row only | upload / replace / delete |
| `service_role` (server only) | full | full | full | full |

- RLS is enabled on `products`, `categories` and `admins`.
- Write policies call `public.is_admin()`, a `security definer` function that only
  returns a boolean.
- `admins` has no insert/update/delete policy: it can only be changed from the
  SQL editor or with the service role.
- Public sign-ups are disabled, so visitors cannot obtain an authenticated token
  at all.
- The frontend only ever uses the anon key.
- The setup script (`scripts/setup-supabase.sh`) grants admin access only to the
  explicitly approved email you provide; never the service_role key.

### Quick verification with curl

**Public read should work:**

```bash
curl "$VITE_SUPABASE_URL/rest/v1/products?select=id,name&limit=2" \
  -H "apikey: $VITE_SUPABASE_ANON_KEY"
```

**Anonymous write must fail** (expect `401`/`403` or an RLS error):

```bash
curl -X DELETE "$VITE_SUPABASE_URL/rest/v1/products?id=eq.00000000-0000-0000-0000-000000000000" \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY"
```

Also check the built bundle contains no secret:

```bash
grep -r "service_role" dist/ || echo "clean"
```

---

## 5. Data model

```
categories
  id          uuid pk
  name        text
  slug        text unique
  created_at  timestamptz
  updated_at  timestamptz

products
  id           uuid pk
  name         text
  slug         text unique
  description  text
  price        numeric(10,2)  (INR)
  category_id  uuid → categories.id  (on delete restrict)
  image_url    text
  availability 'Available' | 'Out of Stock'
  created_at   timestamptz
  updated_at   timestamptz

admins
  user_id    uuid pk → auth.users.id
  email      text
  created_at timestamptz
```

A collection can only be deleted once it holds no products, which is why the
delete button is disabled for non-empty collections.

---

## 6. Everyday use

1. Sign in at `/admin`.
2. **Overview** shows totals and recent pieces.
3. **Products** → search/filter, add, edit, toggle availability, delete.
4. **Collections** → add, rename, or remove empty collections.

Changes are written immediately and appear on the public catalogue on the next
page load. Every destructive action asks for confirmation and every result is
reported with a success or error notification.

---

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `/admin` says “Connect Supabase…” | Env vars missing in this build | Create `.env.local` / add Cloudflare env vars, then restart or redeploy. |
| Catalogue shows “could not be loaded” | Schema not run or wrong URL/key | Run the schema migration (`01_schema.sql` or the CLI script); recheck Project URL and anon key. |
| “Invalid login credentials” | Wrong password or unconfirmed user | Reset the password in Authentication → Users. |
| “This account is not an administrator” | No row in `public.admins` | Add the account’s row via the SQL editor or re-run `04_grant_admin.sql` with the exact email. |
| Writes fail with `permission denied` / RLS | Account is not an admin, or RLS files were not run | Check `select * from public.admins;` and re-run the schema migration. |
| Photo upload fails | File over 5 MB, wrong type, or storage policies missing | Compress the image; run `03_storage.sql`. |
| Broken photos | Private bucket or deleted file | Bucket must be **public**; re-upload the image. |
| `/admin` 404 on Cloudflare | SPA fallback missing | Ensure `public/_redirects` is deployed with the build. |
| Changes don’t appear publicly | Browser cache of an old tab | Reload the public page; the catalogue fetches on mount. |
| `/admin` says “Setup not complete” after running the script | The script was run but the Auth user wasn’t created yet | Create the Auth user first (Authentication → Users → Add user, Auto Confirm), then re-run the script or the grant SQL. |
| Migrations error: “found local migration files to be inserted before the last migration on remote database” | The remote already has migrations with later timestamps | Use `supabase migration repair` or, as a last resort, `--include-all` (safe, idempotent, but adds the migrations to history). |

---

## 8. Granting additional admin accounts later

To add another staff member:

1. Create the user in **Authentication → Users** (Auto Confirm).
2. Re-run the setup script with their email:

```bash
./scripts/setup-supabase.sh --admin-email another@example.com
```

or run the grant SQL manually:

```sql
do $$
declare
  target_email text := 'another@example.com';
  matched integer;
begin
  insert into public.admins (user_id, email)
  select id, email
  from auth.users
  where lower(email) = lower(target_email)
  on conflict (user_id) do update set email = excluded.email;
  get diagnostics matched = row_count;
  if matched = 0 then
    raise exception 'No auth user exists for %. Create the user in Authentication → Users first.', target_email;
  end if;
end
$$;
```

To revoke access, delete that account's row from `public.admins` in the SQL
editor. The Auth account can stay; it simply cannot write.

---

## 9. Migration workflow (CLI)

- **Create a new migration:** `supabase migration new <name>` (creates
  `supabase/migrations/YYYYMMDDHHMMSS_<name>.sql`).
- **Apply pending migrations:** `supabase db push` (or the setup script).
- **List applied migrations:** `supabase migration list --remote`.
- **Migrations are idempotent:** `create table if not exists`, `on conflict do
  nothing`, `drop policy if exists … create policy …`. Safe to re-run.
