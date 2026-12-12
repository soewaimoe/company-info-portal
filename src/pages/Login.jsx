import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../auth/useAuth'

export default function Login() {
  const { configured, loading, user, profile, error: authError, signIn, resetPassword } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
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
          <h1>Firebase setup required</h1>
          <p>Add the <code>VITE_FIREBASE_*</code> variables to your local environment, then restart the app.</p>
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

  async function handleResetPassword() {
    if (!email.trim()) {
      setError('Enter your work email before requesting a password reset.')
      return
    }
    setResetting(true)
    setResetMessage('')
    setError('')
    try {
      await resetPassword(email.trim())
      setResetMessage('Password reset instructions were sent to your email.')
    } catch (resetError) {
      setError(resetError.message || 'Unable to send password reset instructions.')
    } finally {
      setResetting(false)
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
          <button className="link-button" type="button" onClick={handleResetPassword} disabled={resetting}>
            {resetting ? 'Sending reset instructions…' : 'Forgot password?'}
          </button>
          {resetMessage && <p className="auth-success" role="status">{resetMessage}</p>}
        </form>
        <p className="auth-footnote">Access to company information is available to authorized employees only.</p>
      </section>
    </main>
  )
}
