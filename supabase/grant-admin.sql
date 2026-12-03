-- ─────────────────────────────────────────────────────────────
--  UJ CREATIONS · authorise an admin account (manual fallback)
--
--  The normal way to do this is:
--
--    ./scripts/setup-supabase.sh --admin-email owner@example.com
--
--  This file exists for when you prefer the dashboard or cannot run
--  the script. It is NOT a migration and must not be added to
--  supabase/migrations/: it contains a specific email address.
--
--  There is no default admin and no password is created here.
--
--  Step 1  Supabase → Authentication → Users → "Add user"
--          Enter the owner's email and a strong password and tick
--          "Auto Confirm User" (or send an invite).
--
--  Step 2  Replace owner@example.com below with that exact email,
--          then run this file in the SQL editor.
--
--  Step 3  Sign in at /admin with those credentials.
--
--  The block raises an error (and changes nothing) if no auth user
--  with that email exists, so a typo cannot silently grant nothing.
-- ─────────────────────────────────────────────────────────────

do $$
declare
  target_email text := 'owner@example.com';
  matched integer;
begin
  insert into public.admins (user_id, email)
  select id, email
  from auth.users
  where lower(email) = lower(target_email)
  on conflict (user_id) do update set email = excluded.email;

  get diagnostics matched = row_count;

  if matched = 0 then
    raise exception
      'No auth user exists for %. Create the user in Authentication → Users first.',
      target_email;
  end if;
end
$$;

-- Verify the grant. Only the accounts listed here can manage the catalogue.
select a.user_id, a.email, u.last_sign_in_at
from public.admins a
join auth.users u on u.id = a.user_id
order by a.created_at;
