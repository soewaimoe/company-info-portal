import { Mail, Phone, MapPin, Globe2, ArrowUpRight, Building2, UsersRound, Handshake, Megaphone } from 'lucide-react'
import data from '../data/company.json'
import PageHeader from '../components/PageHeader'

const contacts = [
  { name: 'General inquiries', description: 'Questions about Northstar or getting in touch.', email: data.company.email, icon: Building2, tone: 'blue' },
  { name: 'People & Culture', description: 'People-related questions and employee support.', email: 'people@northstar.example', icon: UsersRound, tone: 'violet' },
  { name: 'Partnerships', description: 'Explore a partnership or business opportunity.', email: 'partners@northstar.example', icon: Handshake, tone: 'green' },
  { name: 'Press & media', description: 'Media inquiries, interviews, and press resources.', email: 'press@northstar.example', icon: Megaphone, tone: 'amber' },
]

export default function Contacts() {
  const { company } = data
  return (
    <>
      <PageHeader eyebrow="GET IN TOUCH" title="Contact us" description="Whether you’re a teammate, a partner, or just curious—we’d love to hear from you." />
      <div className="contact-grid">
        {contacts.map(({ name, description, email, icon: Icon, tone }) => (
          <article className="content-card contact-card" key={name}>
            <div className={`contact-icon tone-${tone}`}><Icon size={20} /></div>
            <h2>{name}</h2><p>{description}</p>
            <a href={`mailto:${email}`} className="contact-email"><Mail size={15} />{email}<ArrowUpRight size={14} /></a>
          </article>
        ))}
      </div>
      <section className="content-card contact-office">
        <div className="office-heading"><span className="contact-icon tone-blue"><MapPin size={20} /></span><div><span className="eyebrow">HEADQUARTERS</span><h2 className="card-title">{company.headquarters}</h2></div></div>
        <p className="office-address">{company.address}</p>
        <div className="office-links"><a href={`tel:${company.phone}`}><Phone size={16} />{company.phone}</a><a href={`https://${company.website}`} target="_blank" rel="noreferrer"><Globe2 size={16} />{company.website}<ArrowUpRight size={14} /></a></div>
      </section>
    </>
  )
}
