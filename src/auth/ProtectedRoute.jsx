import { Navigate, useLocation } from 'react-router-dom'
import StatePanel from '../components/StatePanel'
import { useAuth } from './useAuth'

export default function ProtectedRoute({ children }) {
  const { configured, loading, user, profile, error, retryProfile } = useAuth()
  const location = useLocation()

  if (!configured) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Connect your Supabase project</h1>
          <p>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in your local environment, then restart Vite.</p>
        </section>
      </main>
    )
  }
  if (loading) return <StatePanel loading title="Checking your session" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (error || !profile) {
    return (
      <main className="auth-page">
        <section className="auth-card" role="alert">
          <h1>Account profile unavailable</h1>
          <p>{error || 'Your account profile could not be loaded.'}</p>
          <button className="primary-button" type="button" onClick={retryProfile}>Try again</button>
        </section>
      </main>
    )
  }
  return children
}
