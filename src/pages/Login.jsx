import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../auth/useAuth'

export default function Login() {
  const { configured, loading, user, profile, error: authError, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const destination = typeof location.state?.from === 'string' && location.state.from.startsWith('/') && !location.state.from.startsWith('//')
    ? location.state.from
    : '/'

  if (loading) return <StatePanel loading title="Checking your session" />
  if (!configured) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <BrandMark />
          <h1>Supabase setup required</h1>
          <p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to your local environment, then restart the app.</p>
        </section>
      </main>
    )
  }
  if (user) return <Navigate to={profile ? destination : '/'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch (signInError) {
      setError(signInError.message || 'Unable to sign in. Check your credentials and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <BrandMark />
        <p className="eyebrow">COMPANY INFORMATION PORTAL</p>
        <h1>Welcome back</h1>
        <p className="auth-description">Sign in with the account provided by your company administrator.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          {(error || authError) && <p className="auth-error" role="alert">{error || authError}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-footnote">Access to company information is available to authorized employees only.</p>
      </section>
    </main>
  )
}
