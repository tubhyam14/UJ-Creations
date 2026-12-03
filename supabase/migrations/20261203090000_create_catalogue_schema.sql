-- ─────────────────────────────────────────────────────────────
--  UJ CREATIONS · database schema, Row Level Security & grants
--
--  Supabase migration 1 of 3. Converted from the original
--  supabase/01_schema.sql so it can be applied with the Supabase CLI:
--
--    supabase db push
--
--  The statements are intentionally idempotent. This means the migration
--  is safe to apply to a project that was previously set up by pasting the
--  SQL into the dashboard: existing tables, rows and settings are kept.
-- ─────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

-- ── Tables ────────────────────────────────────────────────────
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 1 and 60),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description  text not null default '' check (char_length(description) <= 1200),
  price        numeric(10, 2) not null check (price >= 0),
  category_id  uuid not null references public.categories (id)
                 on delete restrict on update cascade,
  image_url    text,
  availability text not null default 'Available'
                 check (availability in ('Available', 'Out of Stock')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- The allow-list of accounts allowed to manage the catalogue.
-- Rows are added by scripts/setup-supabase.sh, or manually with
-- supabase/grant-admin.sql. There is deliberately no default admin.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_created_at_idx on public.products (created_at);

-- ── updated_at trigger ────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ── Admin check ───────────────────────────────────────────────
-- Security definer so policies can read the allow-list even though
-- `admins` itself is locked down. Runs as the function owner, not
-- the caller, and only ever returns a boolean.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ── Row Level Security ────────────────────────────────────────
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.admins enable row level security;

-- Public catalogue: anyone may read products and categories.
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

-- Only allow-listed admins may write.
drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete to authenticated
  using (public.is_admin());

-- An admin may check their own allow-list row (used by the dashboard),
-- but there is deliberately no insert/update/delete policy: the table
-- can only be changed from the Supabase SQL editor, the setup script,
-- or a service-role connection. Never from the browser.
drop policy if exists "Admins can read their own row" on public.admins;
create policy "Admins can read their own row"
  on public.admins for select to authenticated
  using (user_id = auth.uid());

-- ── Grants ────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;

grant select on public.products, public.categories to anon, authenticated;
grant insert, update, delete on public.products, public.categories to authenticated;

grant select on public.admins to authenticated;
revoke all on public.admins from anon;

-- Belt and braces: nobody but the service role can change the allow-list.
revoke insert, update, delete on public.admins from anon, authenticated;
