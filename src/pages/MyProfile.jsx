import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import { useAuth } from '../auth/useAuth'

export default function MyProfile() {
  const { user, profile } = useAuth()
  const name = profile?.full_name || user?.email || 'Employee'
  const employee = { name, role: profile?.role || 'EMPLOYEE', color: 'blue' }

  return (
    <>
      <PageHeader eyebrow="MY ACCOUNT" title="My profile" description="Your signed-in account information." />
      <section className="content-card">
        <Avatar employee={employee} size="large" />
        <h2>{name}</h2>
        <p>{user?.email}</p>
        <p>Role: <strong>{profile?.role}</strong></p>
        {profile?.department_id && <p>Department: <strong>{profile.department_id}</strong></p>}
      </section>
    </>
  )
}
