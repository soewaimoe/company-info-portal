import { ArrowUpRight, Globe2, MapPin, Phone, Mail, CalendarDays, UsersRound, Building2, Network } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatePanel from '../components/StatePanel'

export default function Company() {
  const { company } = useOutletContext()
  if (!company) {
    return (
      <>
        <PageHeader eyebrow="WHO WE ARE" title="The company" description="Company details will appear here when they are available." />
        <StatePanel title="Company profile is empty" message="Ask an administrator to configure the company profile in Supabase." />
      </>
    )
  }
  return (
    <>
      <PageHeader eyebrow="WHO WE ARE" title="The company" description="A little context about the people, purpose, and place behind Northstar." />
      <section className="company-hero content-card">
        <div className="company-monogram"><span className="company-monogram-mark">N</span></div>
        <div className="company-hero-copy">
          <span className="company-industry">{company.industry}</span>
          <h2>{company.fullName}</h2>
          <p>{company.tagline}</p>
          <a href={`https://${company.website}`} className="website-link" target="_blank" rel="noreferrer">{company.website}<ArrowUpRight size={15} /></a>
        </div>
      </section>
      <div className="company-layout">
        <section className="content-card about-card">
          <h2 className="card-title">Our story</h2>
          <p className="body-copy">{company.description}</p>
          <p className="body-copy">Since {company.founded}, we’ve grown into a team of thoughtful builders, designers, and problem-solvers. We believe the best work comes from bringing different perspectives together—and giving people the trust and space to do their best.</p>
          <div className="company-values">
            <span><i className="value-dot value-blue" />Stay curious</span><span><i className="value-dot value-purple" />Build with care</span><span><i className="value-dot value-green" />Grow together</span>
          </div>
        </section>
        <section className="content-card facts-card">
          <h2 className="card-title">Northstar at a glance</h2>
          <div className="fact-list">
            <div className="fact-row"><span className="fact-icon"><CalendarDays size={17} /></span><span>Founded</span><strong>{company.founded}</strong></div>
            <div className="fact-row"><span className="fact-icon"><UsersRound size={17} /></span><span>Our people</span><strong>{company.employees}</strong></div>
            <div className="fact-row"><span className="fact-icon"><Network size={17} /></span><span>Departments</span><strong>{company.departments}</strong></div>
            <div className="fact-row"><span className="fact-icon"><Building2 size={17} /></span><span>Locations</span><strong>{company.locations}</strong></div>
          </div>
        </section>
      </div>
      <section className="content-card company-contact-card">
        <div><span className="eyebrow">COME SAY HELLO</span><h2 className="card-title">Find us around the world</h2><p className="card-subtitle">Our home base is in San Francisco, with teams in five locations.</p></div>
        <div className="company-contact-details">
          <div><MapPin size={17} /><span>{company.address}</span></div>
          <a href={`tel:${company.phone}`}><Phone size={17} /><span>{company.phone}</span></a>
          <a href={`mailto:${company.email}`}><Mail size={17} /><span>{company.email}</span></a>
          <a href={`https://${company.website}`} target="_blank" rel="noreferrer"><Globe2 size={17} /><span>{company.website}</span><ArrowUpRight size={14} /></a>
        </div>
      </section>
    </>
  )
}
