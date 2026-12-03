import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  Loader2,
  LogOut,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'

export function AdminSplash({ label = 'Opening the studio…' }) {
  return (
    <div className="admin-splash" role="status" aria-live="polite">
      <Loader2 className="admin-spin" aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}

/** Shown when the build has no Supabase URL / key. */
export function AdminSetupNotice() {
  return (
    <div className="admin-notice-page">
      <div className="admin-notice-card">
        <span className="admin-notice-card__icon" aria-hidden="true">
          <Database />
        </span>
        <span className="admin-notice-card__eyebrow">Almost there</span>
        <h1>Connect Supabase to switch on the dashboard</h1>
        <p>
          The catalogue is currently running on the bundled demo data. Add your
          Supabase project URL and public anon key, then restart the dev server or
          rebuild — the dashboard will connect automatically.
        </p>

        <ol className="admin-notice-list">
          <li>
            Run the setup script: <code>./scripts/setup-supabase.sh --project-ref
            <var>PROJECT_REF</var> --admin-email <var>ADMIN_EMAIL</var></code>. This
            will link the project, apply the database migrations, grant admin access
            and write <code>.env.local</code> automatically.
          </li>
          <li>
            If you prefer the dashboard, you can also run the SQL files manually:
            <code>supabase/01_schema.sql</code>, <code>supabase/02_seed.sql</code>,
            <code>supabase/03_storage.sql</code> (in the SQL Editor), then add the
            admin grant from <code>supabase/grant-admin.sql</code>.
          </li>
          <li>
            Sign in at <code>/admin</code> with the admin email and password you
            created in Supabase Authentication.
          </li>
        </ol>

        <p className="admin-notice-card__foot">
          The full walkthrough lives in <code>docs/SUPABASE_SETUP.md</code>.
        </p>

        <Link to="/" className="admin-btn admin-btn--primary">
          <ArrowLeft aria-hidden="true" />
          Back to the catalogue
        </Link>
      </div>
    </div>
  )
}

/** Signed in, but the account is not on the admin allow-list. */
export function AdminUnauthorised() {
  const { signOut, user } = useAuth()

  return (
    <div className="admin-notice-page">
      <div className="admin-notice-card">
        <span className="admin-notice-card__icon admin-notice-card__icon--warn" aria-hidden="true">
          <ShieldAlert />
        </span>
        <span className="admin-notice-card__eyebrow">No access</span>
        <h1>This account is not an administrator</h1>
        <p>
          You are signed in as <strong>{user?.email}</strong>, but this account has not
          been authorised for the studio dashboard. Ask the owner to add it to the{' '}
          <code>admins</code> table.
        </p>

        <div className="admin-notice-actions">
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={() => signOut()}
          >
            <LogOut aria-hidden="true" />
            Sign out
          </button>
          <Link to="/" className="admin-btn admin-btn--ghost">
            Back to the catalogue
          </Link>
        </div>

        <p className="admin-notice-card__foot">
          <AlertTriangle aria-hidden="true" />
          Database rules also block writes from unauthorised accounts.
        </p>
      </div>
    </div>
  )
}
