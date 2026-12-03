import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Loader2,
} from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../auth/AuthProvider'
import { useToast } from './components/ToastProvider'
import { site } from '../config/site'

const NAV = [
  { to: '/admin', label: 'Overview', short: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', short: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Collections', short: 'Collections', icon: Layers },
]

function initialsFor(email = '') {
  const name = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
  const parts = name.split(/\s+/).filter(Boolean)
  if (!parts.length) return 'UJ'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const { notify } = useToast()
  const [signingOut, setSigningOut] = useState(false)
  const email = user?.email ?? 'Signed in'

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
    } catch (error) {
      notify('error', error.message)
      setSigningOut(false)
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand__mark" aria-hidden="true">
            UJ
          </span>
          <span className="admin-brand__text">
            <strong>{site.name}</strong>
            <small>Studio admin</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Dashboard sections">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav__link${isActive ? ' is-active' : ''}`}
            >
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__foot">
          <div className="admin-account">
            <span className="admin-account__avatar" aria-hidden="true">
              {initialsFor(user?.email)}
            </span>
            <span className="admin-account__meta">
              <small>Signed in as</small>
              <span title={email}>{email}</span>
            </span>
          </div>

          <div className="admin-sidebar__actions">
            <ThemeToggle />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? (
                <Loader2 className="admin-spin" aria-hidden="true" />
              ) : (
                <LogOut aria-hidden="true" />
              )}
              Sign out
            </button>
          </div>

          <Link to="/" className="admin-view-site">
            View live catalogue
            <ExternalLink aria-hidden="true" />
          </Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-mobilebar">
          <Link to="/admin" className="admin-brand admin-brand--compact">
            <span className="admin-brand__mark" aria-hidden="true">
              UJ
            </span>
            <span className="admin-brand__text">
              <strong>{site.name}</strong>
              <small>Studio admin</small>
            </span>
          </Link>
          <div className="admin-mobilebar__actions">
            <ThemeToggle />
            <button
              type="button"
              className="admin-icon-btn"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sign out"
            >
              {signingOut ? (
                <Loader2 className="admin-spin" aria-hidden="true" />
              ) : (
                <LogOut aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <nav className="admin-mobiletabs" aria-label="Dashboard sections">
          {NAV.map(({ to, short, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `admin-mobiletabs__link${isActive ? ' is-active' : ''}`
              }
            >
              <Icon aria-hidden="true" />
              {short}
            </NavLink>
          ))}
        </nav>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
