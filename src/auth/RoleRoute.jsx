import { Navigate, useLocation } from 'react-router-dom'
import StatePanel from '../components/StatePanel'
import { useAuth } from './useAuth'

export default function RoleRoute({ allowedRoles, children }) {
  const { loading, profile } = useAuth()
  const location = useLocation()

  if (loading) return <StatePanel loading title="Checking permissions" />
  if (!profile || !allowedRoles.includes(profile.role)) {
    return <Navigate to="/access-denied" replace state={{ from: location.pathname }} />
  }
  return children
}
