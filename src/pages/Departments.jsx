import { Code2, Palette, Layers3, Megaphone, Heart, ChartNoAxesColumnIncreasing, Settings2, Wallet, ArrowUpRight, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import data from '../data/company.json'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'

const icons = { code: Code2, palette: Palette, layers: Layers3, megaphone: Megaphone, heart: Heart, chart: ChartNoAxesColumnIncreasing, settings: Settings2, wallet: Wallet }
const leaders = Object.fromEntries(data.employees.map((person) => [person.name, person]))

export default function Departments() {
  return (
    <>
      <PageHeader eyebrow="HOW WE WORK" title="Our departments" description="Different disciplines, shared ambition. Get to know the teams that make Northstar." />
      <div className="directory-summary"><span><strong>{data.departments.length}</strong> teams</span><span className="summary-separator" /><span><strong>{data.company.employees}</strong> people across Northstar</span></div>
      <div className="department-grid">
        {data.departments.map((department) => {
          const Icon = icons[department.icon] || UsersRound
          const lead = leaders[department.lead]
          return (
            <article className="content-card department-card" key={department.id}>
              <div className="department-card-top">
                <div className={`department-icon tone-${department.color}`}><Icon size={20} /></div>
                <span className="department-size"><UsersRound size={14} />{department.employees}</span>
              </div>
              <h2>{department.name}</h2>
              <p>{department.description}</p>
              <div className="department-lead">
                {lead ? <Avatar employee={lead} size="small" /> : <span className={`avatar avatar-${department.color} avatar-small`}>{department.lead.split(' ').map((part) => part[0]).join('')}</span>}
                <div><span>Department lead</span><strong>{department.lead}</strong></div>
                <Link to={`/employees?search=${encodeURIComponent(department.lead)}`} className="lead-arrow" aria-label={`View ${department.lead} in employee directory`}><ArrowUpRight size={16} /></Link>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
