import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, Mail, MapPin, X } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import StatePanel from '../components/StatePanel'

export default function Employees() {
  const { departments, employees: directoryEmployees } = useOutletContext()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('search') || '')
  const [department, setDepartment] = useState('All departments')
  const employees = useMemo(() => directoryEmployees.filter((employee) => {
    const matchesQuery = `${employee.name} ${employee.role} ${employee.department} ${employee.location}`.toLowerCase().includes(query.trim().toLowerCase())
    return matchesQuery && (department === 'All departments' || employee.department === department)
  }), [directoryEmployees, query, department])

  return (
    <>
      <PageHeader eyebrow="PEOPLE DIRECTORY" title="The people of Northstar" description="Find a teammate, learn what they do, and say hello." />
      <section className="directory-toolbar" aria-label="Filter employees">
        <label className="directory-search"><Search size={18} /><span className="sr-only">Search employees</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, role, or location…" /></label>
        <label className="department-filter"><SlidersHorizontal size={16} /><span className="sr-only">Filter by department</span><select value={department} onChange={(event) => setDepartment(event.target.value)}><option>All departments</option>{departments.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
      </section>
      <div className="directory-result-count" aria-live="polite">{employees.length} {employees.length === 1 ? 'person' : 'people'}{department !== 'All departments' ? ` in ${department}` : ' in the directory'}</div>
      {employees.length ? (
        <div className="employee-grid">
          {employees.map((employee) => (
            <article className="content-card employee-card" key={employee.id}>
              <Avatar employee={employee} size="large" />
              <h2>{employee.name}</h2><p className="employee-role">{employee.role}</p>
              <span className="employee-dept">{employee.department}</span>
              <div className="employee-card-footer"><a href={`mailto:${employee.email}`}><Mail size={14} />Email</a><span><MapPin size={14} />{employee.location}</span></div>
            </article>
          ))}
        </div>
      ) : <StatePanel title="No teammates found" message="Try a different name, role, location, or department." />}
      {query && <button className="clear-search" onClick={() => setQuery('')}><X size={14} />Clear search</button>}
    </>
  )
}
