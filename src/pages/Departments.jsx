import { Code2, Palette, Layers3, Megaphone, Heart, ChartNoAxesColumnIncreasing, Settings2, Wallet, ArrowUpRight, UsersRound } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import StatePanel from '../components/StatePanel'
import AdminRecordManager from '../components/AdminRecordManager'
import { departmentService } from '../firebase/services/departmentService'
import { useAuth } from '../auth/useAuth'

const icons = { code: Code2, palette: Palette, layers: Layers3, megaphone: Megaphone, heart: Heart, chart: ChartNoAxesColumnIncreasing, settings: Settings2, wallet: Wallet }

export default function Departments() {
  const { company, departments, employees } = useOutletContext()
  const { profile } = useAuth()
  const leaders = Object.fromEntries(employees.map((person) => [person.name, person]))
  const canManage = ['ADMIN', 'HR'].includes(profile?.role)
  const departmentRecords = departments.map((department) => ({
    id: department.id,
    name: department.name,
    leadName: department.lead,
    memberCount: department.employees,
    icon: department.icon,
    color: department.color,
    description: department.description,
  }))
  return (
    <>
      <PageHeader eyebrow="HOW WE WORK" title="Our departments" description="Different disciplines, shared ambition. Get to know the teams that make Northstar." />
      <div className="directory-summary"><span><strong>{departments.length}</strong> teams</span><span className="summary-separator" /><span><strong>{company?.employees || 0}</strong> people across Northstar</span></div>
      {departments.length ? <div className="department-grid">
        {departments.map((department) => {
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
      </div> : <StatePanel title="No departments yet" message="Department details will appear here when available." />}
      {canManage && (
        <AdminRecordManager
          title="Department administration"
          records={departmentRecords}
          fields={[
            { name: 'name', label: 'Department name', required: true },
            { name: 'leadName', label: 'Department lead' },
            { name: 'memberCount', label: 'Member count', type: 'number' },
            { name: 'icon', label: 'Icon name' },
            { name: 'color', label: 'Color name' },
            { name: 'description', label: 'Description', type: 'textarea' },
          ]}
          onCreate={(data) => departmentService.create({ ...data, memberCount: Number(data.memberCount || 0) })}
          onUpdate={(id, data) => departmentService.update(id, { ...data, memberCount: Number(data.memberCount || 0) })}
          onDelete={(id) => departmentService.remove(id)}
          label={(record) => record.name}
        />
      )}
    </>
  )
}
