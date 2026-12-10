import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionHeading({ title, link, to }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {link && <Link to={to} className="text-link">{link}<ArrowRight size={15} /></Link>}
    </div>
  )
}
