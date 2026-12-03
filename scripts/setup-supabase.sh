#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  UJ CREATIONS · Supabase CLI setup
#
#  Links this repository to a Supabase project, applies the
#  migrations, grants one explicitly approved admin account,
#  writes .env.local with public credentials only, and verifies
#  the database and the public catalogue.
#
#  It NEVER resets, truncates or deletes the remote database, and
#  it never asks for or writes a service_role / secret key.
#
#  Usage: ./scripts/setup-supabase.sh --help
# ─────────────────────────────────────────────────────────────

set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

MIGRATION_DIR="supabase/migrations"
EXPECTED_MIGRATIONS="'20261203090000','20261203090100','20261203090200'"

# ── Output ────────────────────────────────────────────────────
if [[ -t 1 ]]; then
  C_RESET=$'\033[0m'
  C_INFO=$'\033[36m'
  C_OK=$'\033[32m'
  C_WARN=$'\033[33m'
  C_ERR=$'\033[31m'
  C_BOLD=$'\033[1m'
else
  C_RESET=''
  C_INFO=''
  C_OK=''
  C_WARN=''
  C_ERR=''
  C_BOLD=''
fi

info() { printf '%s•%s %s\n' "$C_INFO" "$C_RESET" "$*"; }
ok()   { printf '%s✓%s %s\n' "$C_OK" "$C_RESET" "$*"; }
warn() { printf '%s!%s %s\n' "$C_WARN" "$C_RESET" "$*" >&2; }
die()  { printf '\n%sError:%s %s\n' "$C_ERR" "$C_RESET" "$*" >&2; exit 1; }

on_error() {
  local status=$?
  printf '\n%sError:%s setup stopped at line %s (exit %s).\n' \
    "$C_ERR" "$C_RESET" "$1" "$status" >&2
  printf 'No database reset or deletion was attempted.\n' >&2
  exit "$status"
}
trap 'on_error $LINENO' ERR

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/uj-supabase.XXXXXX")"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

# ── Defaults ──────────────────────────────────────────────────
PROJECT_REF=""
ADMIN_EMAIL=""
ENV_URL=""
ENV_KEY=""
ASSUME_YES=false
DRY_RUN=false
SKIP_LOGIN=false
SKIP_LINK=false
SKIP_PUSH=false
SKIP_ADMIN=false
SKIP_ENV=false
SKIP_VERIFY=false

usage() {
  cat <<'EOF'
UJ CREATIONS · Supabase CLI setup

Usage:
  ./scripts/setup-supabase.sh [options]

The script is interactive by default. Options exist for automation and
for re-running only part of the setup.

Options:
  --project-ref REF      Supabase project ref (20 lowercase letters/digits).
                         A dashboard project URL is also accepted.
  --admin-email EMAIL    Email of an Auth user to add to the admin allow-list.
  --env-url URL          Override the project URL written to .env.local.
  --env-key KEY          Public anon/publishable key. Prefer the hidden prompt:
                         values passed on the command line can end up in shell
                         history. Secret/service_role keys are always rejected.
  --yes                  Answer yes to confirmations. The admin Auth user must
                         still exist, and missing values are not invented.
  --dry-run              Show the migrations that would be applied, then stop.
                         Nothing is pushed, granted or written.
  --skip-login           Do not run `supabase login` (assume already signed in).
  --skip-link            Do not run `supabase link` (assume already linked).
  --skip-push            Do not apply migrations.
  --skip-admin           Do not grant admin access.
  --skip-env             Do not read or write .env.local.
  --skip-verify          Do not verify the database or public catalogue.
  -h, --help             Show this help.

Safety:
  * Never calls `supabase db reset` and never drops/truncates remote data.
  * Only applies migrations that are not already in the remote history.
  * Never asks for, writes, or prints the service_role/secret key.
  * Admin access is granted only to the exact email you provide, and only if
    that Auth user already exists.

Manual dashboard steps (cannot be safely automated here):
  1. Create the admin user in Authentication → Users (with a strong password).
  2. Disable public sign-ups in Authentication → Sign In / Providers → Email.
  3. Add your production URL to Authentication → URL Configuration.
  4. Add the two VITE_SUPABASE_* variables to Cloudflare Pages.

Documentation: docs/SUPABASE_SETUP.md
EOF
}

# ── Argument parsing ─────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project-ref)
      [[ $# -ge 2 ]] || die "--project-ref needs a value."
      PROJECT_REF="$2"; shift 2 ;;
    --project-ref=*) PROJECT_REF="${1#*=}"; shift ;;
    --admin-email)
      [[ $# -ge 2 ]] || die "--admin-email needs a value."
      ADMIN_EMAIL="$2"; shift 2 ;;
    --admin-email=*) ADMIN_EMAIL="${1#*=}"; shift ;;
    --env-url)
      [[ $# -ge 2 ]] || die "--env-url needs a value."
      ENV_URL="$2"; shift 2 ;;
    --env-url=*) ENV_URL="${1#*=}"; shift ;;
    --env-key)
      [[ $# -ge 2 ]] || die "--env-key needs a value."
      ENV_KEY="$2"; shift 2 ;;
    --env-key=*) ENV_KEY="${1#*=}"; shift ;;
    --yes) ASSUME_YES=true; shift ;;
    --dry-run) DRY_RUN=true; shift ;;
    --skip-login) SKIP_LOGIN=true; shift ;;
    --skip-link) SKIP_LINK=true; shift ;;
    --skip-push) SKIP_PUSH=true; shift ;;
    --skip-admin) SKIP_ADMIN=true; shift ;;
    --skip-env) SKIP_ENV=true; shift ;;
    --skip-verify) SKIP_VERIFY=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) usage >&2; die "Unknown option: $1" ;;
  esac
done

# ── Helpers ───────────────────────────────────────────────────
trim() {
  local value="$1"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  printf '%s' "$value"
}

confirm() {
  local prompt="$1" answer
  if $ASSUME_YES; then return 0; fi
  [[ -t 0 ]] || return 1
  printf '%s [y/N] ' "$prompt"
  read -r answer || return 1
  case "$answer" in
    y|Y|yes|YES|Yes) return 0 ;;
    *) return 1 ;;
  esac
}

sql_literal() {
  printf '%s' "$1" | sed "s/'/''/g"
}

is_email() {
  [[ "$1" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]]
}

normalize_project_ref() {
  local value="$1"
  value="$(printf '%s' "$value" | tr -d '[:space:]')"

  # Accept a full dashboard URL as a convenience.
  if [[ "$value" =~ /project/([a-z0-9]{20}) ]]; then
    value="${BASH_REMATCH[1]}"
  fi

  if [[ ! "$value" =~ ^[a-z0-9]{20}$ ]]; then
    return 1
  fi
  printf '%s\n' "$value"
}

detect_target_flag() {
  local subcommand="$1" action="$2" help
  help="$("$SUPABASE_BIN" "$subcommand" "$action" --help 2>&1 || true)"
  if printf '%s\n' "$help" | grep -q -- '--remote'; then
    printf '%s\n' '--remote'
  elif printf '%s\n' "$help" | grep -q -- '--linked'; then
    printf '%s\n' '--linked'
  fi
}

validate_public_key() {
  local key="$1" payload decoded=""

  case "$key" in
    sb_secret_*|*service_role*)
      die "That is a secret/service_role key. Never put it in a VITE_ variable or the frontend. Use the anon/publishable key instead."
      ;;
  esac

  if [[ "$key" == *.*.* ]]; then
    payload="$(printf '%s' "$key" | cut -d. -f2)"
    while (( ${#payload} % 4 != 0 )); do
      payload="${payload}="
    done
    if command -v openssl >/dev/null 2>&1; then
      decoded="$(printf '%s' "$payload" | tr '_-' '/+' | openssl base64 -d -A 2>/dev/null || true)"
    elif command -v base64 >/dev/null 2>&1; then
      decoded="$(printf '%s' "$payload" | tr '_-' '/+' | base64 -d 2>/dev/null || true)"
    fi
    if printf '%s' "$decoded" | grep -q '"role"[[:space:]]*:[[:space:]]*"service_role"'; then
      die "That JWT has the service_role role. It must never be used in the frontend. Use the anon/publishable key instead."
    fi
  fi
}

upsert_env() {
  local file="$1" key="$2" value="$3" tmp="$TMP_DIR/env.$$"
  awk -v k="$key" -v v="$value" '
    BEGIN { found = 0 }
    index($0, k "=") == 1 { print k "=" v; found = 1; next }
    { print }
    END { if (!found) print k "=" v }
  ' "$file" > "$tmp"
  mv "$tmp" "$file"
}

# ── 1. Prerequisites ─────────────────────────────────────────
SUPABASE_BIN="${SUPABASE_BIN:-supabase}"
if ! command -v "$SUPABASE_BIN" >/dev/null 2>&1; then
  cat >&2 <<'EOF'
Error: the Supabase CLI is not installed (or is not on PATH).

Install it, then re-run this script:
  macOS/Linux:  brew install supabase/tap/supabase
  npm:          npm install --global supabase
  other:        https://supabase.com/docs/guides/cli/getting-started

Verify with: supabase --version
EOF
  exit 1
fi
SUPABASE_BIN="$(command -v "$SUPABASE_BIN")"

if ! "$SUPABASE_BIN" db query --help >/dev/null 2>&1; then
  die "This Supabase CLI is too old: it has no 'db query' command. Upgrade it (https://supabase.com/docs/guides/cli/getting-started#updating-the-supabase-cli)."
fi
if ! "$SUPABASE_BIN" db query --help 2>&1 | grep -q -- '--file'; then
  die "This Supabase CLI does not support 'db query --file'. Upgrade it before running this script."
fi

PUSH_TARGET_FLAG="$(detect_target_flag db push)"
QUERY_TARGET_FLAG="$(detect_target_flag db query)"
[[ -n "$PUSH_TARGET_FLAG" ]] || die "Could not detect how this CLI targets a remote project for 'db push'. Upgrade the Supabase CLI."
[[ -n "$QUERY_TARGET_FLAG" ]] || die "Could not detect how this CLI targets a remote project for 'db query'. Upgrade the Supabase CLI."

ok "Supabase CLI found: $("$SUPABASE_BIN" --version 2>/dev/null | head -n 1)"

# ── 2. Authentication ────────────────────────────────────────
if ! $SKIP_LOGIN; then
  if "$SUPABASE_BIN" whoami >/dev/null 2>&1; then
    ok "Supabase CLI is already authenticated."
  else
    [[ -t 0 ]] || die "Not authenticated. Run 'supabase login' first, or set SUPABASE_ACCESS_TOKEN, or use --skip-login."
    info "Opening Supabase login…"
    "$SUPABASE_BIN" login || die "Supabase login failed. Nothing was changed."
    "$SUPABASE_BIN" whoami >/dev/null 2>&1 || die "Still not authenticated after login. Run 'supabase login' manually and re-run."
    ok "Signed in to Supabase."
  fi
else
  warn "Skipping login (--skip-login). The CLI must already have an access token."
fi

# ── 3. Initialise only when needed ───────────────────────────
if [[ -f supabase/config.toml || -f supabase/config.jsonc ]]; then
  ok "Supabase project is already initialised."
else
  info "Initialising Supabase project files (config + local scaffolding)…"
  "$SUPABASE_BIN" init || die "supabase init failed. Nothing was changed."
  ok "Supabase project initialised."
fi

[[ -d "$MIGRATION_DIR" ]] || die "Migration directory '$MIGRATION_DIR' is missing."
MIGRATION_COUNT="$(find "$MIGRATION_DIR" -maxdepth 1 -type f -name '*.sql' | wc -l | tr -d ' ')"
[[ "$MIGRATION_COUNT" -gt 0 ]] || die "No migrations found in '$MIGRATION_DIR'. Restore them before running setup."

# ── 4. Project ref ───────────────────────────────────────────
if [[ -z "$PROJECT_REF" ]]; then
  [[ -t 0 ]] || die "No project ref. Pass --project-ref <ref> for non-interactive use."
  attempts=0
  while [[ $attempts -lt 3 ]]; do
    read -r -p "Supabase project ref (or dashboard project URL): " PROJECT_REF || die "Input cancelled."
    if NORMALIZED_REF="$(normalize_project_ref "$PROJECT_REF")"; then
      PROJECT_REF="$NORMALIZED_REF"
      break
    fi
    attempts=$((attempts + 1))
    warn "That does not look like a Supabase project ref. Expected 20 lowercase letters/digits."
  done
  [[ "$PROJECT_REF" =~ ^[a-z0-9]{20}$ ]] || die "No valid project ref supplied."
else
  PROJECT_REF="$(normalize_project_ref "$PROJECT_REF")" || die "Invalid --project-ref. Expected 20 lowercase letters/digits, or a dashboard project URL."
fi
ok "Target project: $PROJECT_REF"

# ── 5. Link ──────────────────────────────────────────────────
if ! $SKIP_LINK; then
  LINKED_REF=""
  if [[ -f supabase/.temp/project-ref ]]; then
    LINKED_REF="$(tr -d '[:space:]' < supabase/.temp/project-ref || true)"
  fi

  if [[ "$LINKED_REF" == "$PROJECT_REF" ]]; then
    ok "Already linked to project $PROJECT_REF."
  else
    info "Linking project $PROJECT_REF…"
    info "If asked, enter the database password from Project Settings → Database."
    "$SUPABASE_BIN" link --project-ref "$PROJECT_REF" || die "Could not link project $PROJECT_REF. Check the ref, your access token and your database password. Nothing was changed."
    ok "Project linked."
  fi
else
  warn "Skipping link (--skip-link). The CLI must already be linked to the intended project."
fi

# ── 6. Apply migrations (never reset) ────────────────────────
if ! $SKIP_PUSH; then
  info "Found $MIGRATION_COUNT migration file(s) in $MIGRATION_DIR."
  if $DRY_RUN; then
    info "Dry run: asking the CLI which migrations would be applied. Nothing will be changed."
    "$SUPABASE_BIN" db push "$PUSH_TARGET_FLAG" --dry-run --yes || die "Dry run failed. Nothing was applied."
    ok "Dry run complete. No migrations were applied, no admin was granted and .env.local was not changed."
    exit 0
  fi

  warn "The next step applies pending migrations to project $PROJECT_REF."
  warn "It does NOT reset, truncate or delete the remote database. Existing products and edits are kept."
  confirm "Apply the pending migrations now?" || die "Cancelled. Nothing was changed."
  info "Applying migrations…"
  "$SUPABASE_BIN" db push "$PUSH_TARGET_FLAG" --yes || die "Migration push failed. No reset was attempted. Fix the error above and re-run; already-applied migrations will be skipped."
  ok "Migrations applied."
else
  warn "Skipping migrations (--skip-push)."
fi

# ── 7. Grant one explicitly approved admin ───────────────────
if ! $SKIP_ADMIN; then
  if [[ -z "$ADMIN_EMAIL" ]]; then
    [[ -t 0 ]] || die "No admin email. Pass --admin-email <email> for non-interactive use, or --skip-admin."
    read -r -p "Admin email (must already exist in Authentication → Users): " ADMIN_EMAIL || die "Input cancelled."
  fi
  ADMIN_EMAIL="$(trim "$ADMIN_EMAIL")"
  is_email "$ADMIN_EMAIL" || die "That does not look like an email address: $ADMIN_EMAIL"

  info "Checking that an Auth user exists for $ADMIN_EMAIL…"
  EMAIL_SQL="$(sql_literal "$ADMIN_EMAIL")"
  GRANT_SQL="$TMP_DIR/grant-admin.sql"
  cat > "$GRANT_SQL" <<SQL
do \$\$
declare
  target_email text := '${EMAIL_SQL}';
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
\$\$;
SQL
  chmod 600 "$GRANT_SQL"

  GRANT_OUTPUT=""
  if GRANT_OUTPUT="$("$SUPABASE_BIN" db query "$QUERY_TARGET_FLAG" --yes --file "$GRANT_SQL" 2>&1)"; then
    printf '%s\n' "$GRANT_OUTPUT"
    ok "Admin access granted to $ADMIN_EMAIL."
  else
    printf '%s\n' "$GRANT_OUTPUT" >&2
    if printf '%s' "$GRANT_OUTPUT" | grep -q 'No auth user exists'; then
      warn "No Auth user exists for $ADMIN_EMAIL, so nothing was granted."
      warn "Create the user in Supabase → Authentication → Users (use a strong password and Auto Confirm), then retry."
      if $ASSUME_YES; then
        die "Admin access was not granted. Create the Auth user first, then re-run with --admin-email."
      fi
      if confirm "Created the user? Retry the grant?"; then
        "$SUPABASE_BIN" db query "$QUERY_TARGET_FLAG" --yes --file "$GRANT_SQL" || die "The admin grant still failed. Nothing was changed."
        ok "Admin access granted to $ADMIN_EMAIL."
      else
        die "Admin access was not granted. Re-run this script when the Auth user exists."
      fi
    else
      die "The admin grant failed. Nothing was changed. Check the error above and the connection to project $PROJECT_REF."
    fi
  fi

  ALLOWLIST_SQL="$TMP_DIR/admins.sql"
  cat > "$ALLOWLIST_SQL" <<'SQL'
select email, created_at
from public.admins
order by created_at;
SQL
  info "Current admin allow-list (only these accounts can write):"
  "$SUPABASE_BIN" db query "$QUERY_TARGET_FLAG" --yes --file "$ALLOWLIST_SQL" || warn "Could not list the admin allow-list (the grant itself may still have succeeded)."
else
  warn "Skipping admin grant (--skip-admin)."
fi

# ── 8. Configure .env.local (public credentials only) ───────
ENV_FILE="$ROOT_DIR/.env.local"
if ! $SKIP_ENV; then
  DEFAULT_URL="https://${PROJECT_REF}.supabase.co"
  EXISTING_URL=""
  EXISTING_KEY=""

  if [[ -f "$ENV_FILE" ]]; then
    EXISTING_URL="$(grep -E '^VITE_SUPABASE_URL=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- || true)"
    EXISTING_KEY="$(grep -E '^VITE_SUPABASE_(ANON|PUBLISHABLE)_KEY=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- || true)"
    EXISTING_URL="$(trim "$EXISTING_URL")"
    EXISTING_KEY="$(trim "$EXISTING_KEY")"
  fi

  if [[ -z "$ENV_URL" ]]; then
    ENV_URL="$DEFAULT_URL"
    if [[ -n "$EXISTING_URL" && "$EXISTING_URL" != "$DEFAULT_URL" ]]; then
      warn "Existing .env.local URL is $EXISTING_URL"
      warn "The linked project URL would be $DEFAULT_URL"
      if ! confirm "Replace the existing URL with $DEFAULT_URL?"; then
        ENV_URL="$EXISTING_URL"
        warn "Keeping the existing URL. Use --env-url to choose a custom URL explicitly."
      fi
    fi
  fi
  ENV_URL="$(trim "$ENV_URL")"
  ENV_URL="${ENV_URL%/}"

  [[ "$ENV_URL" =~ ^https?://[^[:space:]]+$ ]] || die "Invalid Supabase URL: $ENV_URL"
  if [[ "$ENV_URL" != https://* && "$ENV_URL" != http://localhost* && "$ENV_URL" != http://127.0.0.1* ]]; then
    warn "This URL is not HTTPS. Only use that for local testing."
  fi

  if [[ -z "$ENV_KEY" ]]; then
    if [[ -n "$EXISTING_KEY" ]]; then
      ENV_KEY="$EXISTING_KEY"
      ok "Keeping the public key already in .env.local."
    else
      [[ -t 0 ]] || die "No public key. Pass --env-key, or use --skip-env for non-interactive use."
      printf 'Paste the public anon/publishable key (input hidden): '
      IFS= read -rs ENV_KEY || die "Input cancelled."
      printf '\n'
    fi
  fi
  ENV_KEY="$(printf '%s' "$ENV_KEY" | tr -d '[:space:]')"
  [[ -n "$ENV_KEY" ]] || die "The public key is empty."
  validate_public_key "$ENV_KEY"

  if [[ ! -f "$ENV_FILE" ]]; then
    if [[ -f "$ROOT_DIR/.env.example" ]]; then
      cp "$ROOT_DIR/.env.example" "$ENV_FILE"
    else
      : > "$ENV_FILE"
    fi
  fi
  chmod 600 "$ENV_FILE" 2>/dev/null || true

  upsert_env "$ENV_FILE" "VITE_SUPABASE_URL" "$ENV_URL"
  upsert_env "$ENV_FILE" "VITE_SUPABASE_ANON_KEY" "$ENV_KEY"
  chmod 600 "$ENV_FILE" 2>/dev/null || true

  if grep -qE '^(VITE_)?SUPABASE_SERVICE_ROLE_KEY=' "$ENV_FILE" 2>/dev/null; then
    warn "Found a service_role key in .env.local. Remove it: it is not needed and must never ship to the browser."
  fi
  ok "Wrote public credentials to .env.local (mode 600). The key was not printed."
else
  warn "Skipping .env.local (--skip-env)."
fi

# ── 9. Verify database + public catalogue ────────────────────
if ! $SKIP_VERIFY; then
  VERIFY_SQL="$TMP_DIR/verify.sql"
  cat > "$VERIFY_SQL" <<SQL
do \$\$
declare
  missing text;
begin
  if to_regclass('public.products') is null then
    raise exception 'public.products is missing';
  end if;
  if to_regclass('public.categories') is null then
    raise exception 'public.categories is missing';
  end if;
  if to_regclass('public.admins') is null then
    raise exception 'public.admins is missing';
  end if;
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'public.is_admin() is missing';
  end if;

  select string_agg(c.relname, ', ')
    into missing
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname in ('products', 'categories', 'admins')
     and not c.relrowsecurity;
  if missing is not null then
    raise exception 'Row Level Security is not enabled on: %', missing;
  end if;

  if (select count(*) from pg_policies
       where schemaname = 'public'
         and tablename in ('products', 'categories', 'admins')) < 7 then
    raise exception 'Some public RLS policies are missing';
  end if;

  if not exists (select 1 from storage.buckets where id = 'product-images') then
    raise exception 'The product-images storage bucket is missing';
  end if;

  if (select count(*) from pg_policies
       where schemaname = 'storage'
         and tablename = 'objects'
         and policyname ilike '%product images%') < 4 then
    raise exception 'Some product-images storage policies are missing';
  end if;

  if (select count(*) from supabase_migrations.schema_migrations
       where version in (${EXPECTED_MIGRATIONS})) < 3 then
    raise exception 'The catalogue migrations are not all recorded in the migration history';
  end if;
end
\$\$;

select
  (select count(*) from public.products)   as products,
  (select count(*) from public.categories) as collections,
  (select count(*) from public.admins)     as admins,
  (select count(*) from storage.buckets where id = 'product-images') as product_image_bucket;
SQL

  info "Verifying schema, RLS, storage and migration history…"
  "$SUPABASE_BIN" db query "$QUERY_TARGET_FLAG" --yes --file "$VERIFY_SQL" || die "Database verification failed. Review the message above; nothing was reset or deleted."
  ok "Database structure, RLS, storage and migration history look correct."

  if [[ -n "${ENV_URL:-}" && -n "${ENV_KEY:-}" ]]; then
    if ! command -v curl >/dev/null 2>&1; then
      warn "curl is not installed; skipping the public catalogue HTTP check."
    else
      info "Checking the public catalogue with the anon key…"
      HEALTH_CODE="$(curl -sS -o /dev/null -w '%{http_code}' --connect-timeout 10 --max-time 20 \
        -H "apikey: $ENV_KEY" "$ENV_URL/auth/v1/health" 2>/dev/null || true)"
      if [[ "$HEALTH_CODE" != "200" ]]; then
        warn "Auth health endpoint returned HTTP $HEALTH_CODE (continuing; the catalogue check is the important one)."
      fi

      PRODUCTS_BODY="$TMP_DIR/products.json"
      HTTP_CODE="$(curl -sS -o "$PRODUCTS_BODY" -w '%{http_code}' --connect-timeout 10 --max-time 20 \
        "$ENV_URL/rest/v1/products?select=id" \
        -H "apikey: $ENV_KEY" \
        -H "Authorization: Bearer $ENV_KEY" 2>/dev/null || true)"
      if [[ "$HTTP_CODE" != "200" ]]; then
        warn "Public catalogue request failed with HTTP $HTTP_CODE."
        warn "Check VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY and that RLS was applied."
        die "Public catalogue verification failed."
      fi

      if command -v jq >/dev/null 2>&1; then
        PRODUCT_COUNT="$(jq 'length' "$PRODUCTS_BODY" 2>/dev/null || printf '?')"
      else
        PRODUCT_COUNT="$(grep -o '"id"' "$PRODUCTS_BODY" 2>/dev/null | wc -l | tr -d ' ')"
      fi
      ok "Public catalogue is readable anonymously ($PRODUCT_COUNT product(s) returned)."
      if [[ "$PRODUCT_COUNT" == "0" ]]; then
        warn "The catalogue is empty. The seed migration should have inserted 8 products; check the migration output."
      fi
    fi
  else
    warn "Skipping public catalogue HTTP check because no public URL/key is available."
  fi
else
  warn "Skipping verification (--skip-verify)."
fi

# ── 10. Summary + manual steps ───────────────────────────────
printf '\n%sSetup complete.%s\n\n' "$C_BOLD" "$C_RESET"
cat <<EOF
What was done:
  • Project linked:        $PROJECT_REF
  • Migrations:            $MIGRATION_COUNT file(s) in $MIGRATION_DIR
  • Admin allow-list:      ${ADMIN_EMAIL:-skipped}
  • Frontend credentials:  ${ENV_FILE} (public anon/publishable key only)

Manual dashboard steps (the script cannot do these safely):
  1. Authentication → Users: create the admin user with a strong password
     and Auto Confirm (skip if you already did this).
  2. Authentication → Sign In / Providers → Email: disable "Allow new users
     to sign up". The dashboard is invitation-only.
  3. Authentication → URL Configuration: add your production domain to Site
     URL / redirect URLs.
  4. Cloudflare Pages → Settings → Environment variables: add
     VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for Production and Preview.
     Never add a service_role/secret key there.

Run locally:
  npm run dev
  open http://localhost:5173/admin

If you need to grant another admin later:
  ./scripts/setup-supabase.sh --admin-email another@example.com --skip-push --skip-env --skip-verify

To revoke access, delete that account's row from public.admins in the
Supabase SQL editor. The Auth account can stay; it simply cannot write.

Full guide and troubleshooting: docs/SUPABASE_SETUP.md
EOF
