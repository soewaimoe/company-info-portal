import { Link, useOutletContext } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Building2, UsersRound, Network, MapPin, Sparkles, CalendarDays, Clock3 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SectionHeading from '../components/SectionHeading'
import Avatar from '../components/Avatar'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../auth/useAuth'

const formattedDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}).format(new Date()).toUpperCase()

export default function Dashboard() {
  const { company, departments, employees, announcements } = useOutletContext()
  const { user, profile } = useAuth()
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Team member'
  const greetingName = displayName.split(/\s+/)[0]
  const visibleEmployees = profile?.role === 'MANAGER'
    ? employees.filter((employee) => employee.departmentId === profile.department_id)
    : profile?.role === 'EMPLOYEE'
      ? employees.filter((employee) => employee.id === profile.employee_id)
      : employees
  const visibleDepartments = profile?.role === 'MANAGER'
    ? departments.filter((department) => department.id === profile.department_id)
    : departments
  const companyStats = company || { employees: 0, departments: departments.length, locations: 0 }
  const stats = [
    { label: profile?.role === 'EMPLOYEE' ? 'My profile' : 'People', value: profile?.role === 'EMPLOYEE' ? '1' : (visibleEmployees.length || companyStats.employees), change: profile?.role === 'EMPLOYEE' ? 'Your employee record' : 'Across the company', icon: UsersRound, tone: 'blue' },
    { label: 'Departments', value: String(visibleDepartments.length).padStart(2, '0'), change: profile?.role === 'MANAGER' ? 'Your department' : 'Across our teams', icon: Network, tone: 'violet' },
    { label: 'Office locations', value: String(companyStats.locations).padStart(2, '0'), change: 'Across our regions', icon: MapPin, tone: 'green' },
  ]
  return (
    <>
      <PageHeader eyebrow={formattedDate} title={`Good morning, ${greetingName} 👋`} description={`Here’s what’s happening across ${company?.name || 'the company'} today.`} />
      <section className="welcome-card">
        <div className="welcome-content">
          <span className="welcome-kicker"><Sparkles size={14} /> A little about us</span>
          <h2>{company?.tagline || 'Building what’s next, together.'}</h2>
          <p>We’re a team of {companyStats.employees} curious minds working across the world to make work better for everyone.</p>
          <Link to="/company" className="welcome-link">Get to know {company?.name || 'the company'} <ArrowRight size={16} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="art-sun"><Building2 size={33} strokeWidth={1.5} /></div>
          <span className="art-star star-one">✳</span><span className="art-star star-two">✦</span><span className="art-dot" />
        </div>
      </section>

      <section className="stats-grid" aria-label="Company at a glance">
        {stats.map(({ label, value, change, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon tone-${tone}`}><Icon size={19} /></div>
            <p className="stat-label">{label}</p>
            <div className="stat-bottom"><strong>{value}</strong><span>{change}</span></div>
          </article>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="content-card people-card">
          <SectionHeading title="Meet the team" link="All employees" to="/employees" />
          <p className="card-subtitle">A few of the people making things happen.</p>
          <div className="people-list">
            {visibleEmployees.length ? visibleEmployees.slice(0, 4).map((person) => (
              <div className="person-row" key={person.id}>
                <Avatar employee={person} />
                <div className="person-info"><strong>{person.name}</strong><span>{person.role}</span></div>
                <span className="person-department">{person.department}</span>
              </div>
            )) : <StatePanel title="No team members yet" message="Employee details will appear here when available." />}
          </div>
        </section>
        <section className="content-card announcements-card">
          <SectionHeading title="Latest updates" link="All updates" to="/announcements" />
          <p className="card-subtitle">The latest news from around Northstar.</p>
          {announcements.length ? (
            <div className="updates-list">
              {announcements.slice(0, 3).map((item) => (
                <article className="update-item" key={item.id}>
                  <span className="update-date"><CalendarDays size={14} /></span>
                  <div><span className="update-category">{item.category}</span><h3>{item.title}</h3><span className="update-time"><Clock3 size={12} />{item.date}</span></div>
                </article>
              ))}
            </div>
          ) : <StatePanel title="No announcements yet" message="Company updates will appear here." />}
        </section>
      </div>
      <section className="content-card department-preview">
        <SectionHeading title="Our departments" link="Explore teams" to="/departments" />
        <p className="card-subtitle">Great work is a team effort. Meet the groups behind it.</p>
        <div className="department-strip">
          {visibleDepartments.slice(0, 4).map((department) => (
            <Link to="/departments" className="department-chip" key={department.id}>
              <span className={`department-dot dot-${department.color}`} />
              <span>{department.name}</span><span className="department-count">{department.employees}</span><ArrowUpRight size={14} className="chip-arrow" />
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
