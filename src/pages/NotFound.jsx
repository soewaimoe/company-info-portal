import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="not-found">
      <span className="not-found-icon"><Compass size={26} /></span>
      <p className="eyebrow">404 · OFF THE MAP</p>
      <h1>Looks like you’ve<br />lost your north.</h1>
      <p className="page-description">We can’t find the page you’re looking for. Let’s get you back on track.</p>
      <Link to="/" className="primary-button"><ArrowLeft size={16} />Back to overview</Link>
    </div>
  )
}
