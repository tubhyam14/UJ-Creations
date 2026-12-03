import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, AlertCircle } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { isEmail } from '../lib/format'
import { site } from '../config/site'

export default function AdminLogin() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!isEmail(email)) nextErrors.email = 'That does not look like a valid email.'
    if (!password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      await signIn(email, password)
      // The auth listener swaps this screen for the dashboard.
    } catch (error) {
      setFormError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login">
      <aside className="admin-login__aside" aria-hidden="true">
        <div className="admin-login__aside-inner">
          <span className="admin-login__brand">{site.name}</span>
          <p className="admin-login__quote">“{site.tagline}”</p>
          <p className="admin-login__meta">
            {site.collection} · Private studio dashboard
          </p>
        </div>
      </aside>

      <main className="admin-login__main">
        <div className="admin-login__card">
          <Link to="/" className="admin-back-link">
            <ArrowLeft aria-hidden="true" />
            Back to the catalogue
          </Link>

          <span className="admin-login__eyebrow">
            <LockKeyhole aria-hidden="true" />
            Studio admin
          </span>

          <h1 className="admin-login__title">Welcome back</h1>
          <p className="admin-login__lede">
            Sign in to update the catalogue. Only authorised studio accounts have
            access.
          </p>

          {formError && (
            <div className="admin-alert admin-alert--error" role="alert">
              <AlertCircle aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}

          <form className="admin-login__form" onSubmit={handleSubmit} noValidate>
            <div className={`admin-field${errors.email ? ' has-error' : ''}`}>
              <label htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                name="email"
                autoComplete="username"
                autoFocus
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'admin-email-error' : undefined}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="admin-field__error" id="admin-email-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className={`admin-field${errors.password ? ' has-error' : ''}`}>
              <label htmlFor="admin-password">Password</label>
              <div className="admin-password">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'admin-password-error' : undefined}
                  placeholder="Your password"
                />
                <button
                  type="button"
                  className="admin-password__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p className="admin-field__error" id="admin-password-error">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="admin-btn admin-btn--primary admin-btn--block"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="admin-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="admin-login__foot">
            Forgot your password? Ask the studio owner to reset it from the Supabase
            dashboard.
          </p>
        </div>
      </main>
    </div>
  )
}
