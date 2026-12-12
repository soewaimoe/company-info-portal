import { Mail, Phone, MapPin, Globe2, ArrowUpRight, Building2, UsersRound, Handshake, Megaphone } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatePanel from '../components/StatePanel'

const icons = { building: Building2, people: UsersRound, partnerships: Handshake, press: Megaphone }

export default function Contacts() {
  const { company, contacts } = useOutletContext()
  if (!company) {
    return (
      <>
        <PageHeader eyebrow="GET IN TOUCH" title="Contact us" description="Company contact details will appear here when they are available." />
        <StatePanel title="Contact information is unavailable" message="Ask an administrator to configure company details in Supabase." />
      </>
    )
  }
  return (
    <>
      <PageHeader eyebrow="GET IN TOUCH" title="Contact us" description="Whether you’re a teammate, a partner, or just curious—we’d love to hear from you." />
      {contacts.length ? (
        <div className="contact-grid">
          {contacts.map(({ name, description, email, icon, tone }) => {
            const Icon = icons[icon] || Building2
            return (
              <article className="content-card contact-card" key={name}>
                <div className={`contact-icon tone-${tone}`}><Icon size={20} /></div>
                <h2>{name}</h2><p>{description}</p>
                <a href={`mailto:${email}`} className="contact-email"><Mail size={15} />{email}<ArrowUpRight size={14} /></a>
              </article>
            )
          })}
        </div>
      ) : <StatePanel title="No contact information yet" message="Company contacts will appear here when available." />}
      <section className="content-card contact-office">
        <div className="office-heading"><span className="contact-icon tone-blue"><MapPin size={20} /></span><div><span className="eyebrow">HEADQUARTERS</span><h2 className="card-title">{company.headquarters}</h2></div></div>
        <p className="office-address">{company.address}</p>
        <div className="office-links"><a href={`tel:${company.phone}`}><Phone size={16} />{company.phone}</a><a href={`https://${company.website}`} target="_blank" rel="noreferrer"><Globe2 size={16} />{company.website}<ArrowUpRight size={14} /></a></div>
      </section>
    </>
  )
}
