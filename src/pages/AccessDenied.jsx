import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

export default function AccessDenied() {
  return (
    <>
      <PageHeader eyebrow="ACCESS CONTROL" title="Access denied" description="Your account does not have permission to open this page." />
      <section className="content-card">
        <p className="body-copy">Return to the portal dashboard or contact an administrator if you believe this is incorrect.</p>
        <Link className="primary-button" to="/">Return to overview</Link>
      </section>
    </>
  )
}
