import PageHeader from '../components/PageHeader'
import { useEffect, useState } from 'react'
import { userService } from '../firebase/services/userService'

export default function Users() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = userService.watch(
      setUsers,
      (listenerError) => setError(listenerError.message || 'Unable to load users.'),
    )
    return unsubscribe
  }, [])

  return (
    <>
      <PageHeader eyebrow="ADMINISTRATION" title="User management" description="Authorized account role and status administration." />
      {error && <p className="admin-record-error" role="alert">{error}</p>}
      <section className="content-card admin-record-manager">
        <div className="admin-record-heading">
          <h2>Accounts</h2>
          <span className="card-subtitle">Managed through the trusted Firebase CLI</span>
        </div>
        {users.length ? (
          <div className="admin-record-list">
            {users.map((user) => (
              <div className="admin-record-row" key={user.id}>
                <span><strong>{user.fullName || user.email || user.id}</strong><br /><small>{user.email}</small></span>
                <span>{user.role} · {user.active === false ? 'Disabled' : 'Active'}</span>
              </div>
            ))}
          </div>
        ) : <p className="card-subtitle">No user records found.</p>}
      </section>
    </>
  )
}
