import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, Mail, MapPin, X } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import StatePanel from '../components/StatePanel'
import AdminRecordManager from '../components/AdminRecordManager'
import { employeeService } from '../firebase/services/employeeService'
import { useAuth } from '../auth/useAuth'

export default function Employees() {
  const { departments, employees: directoryEmployees } = useOutletContext()
  const { profile } = useAuth()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('search') || '')
  const [department, setDepartment] = useState('All departments')
  const employees = useMemo(() => directoryEmployees.filter((employee) => {
    const matchesQuery = `${employee.name} ${employee.role} ${employee.department} ${employee.location}`.toLowerCase().includes(query.trim().toLowerCase())
    return matchesQuery && (department === 'All departments' || employee.department === department)
  }), [directoryEmployees, query, department])
  const canManage = ['ADMIN', 'HR', 'MANAGER'].includes(profile?.role)
  const departmentOptions = profile?.role === 'MANAGER'
    ? departments.filter((item) => item.id === profile.department_id)
    : departments
  const permittedRecords = profile?.role === 'MANAGER'
    ? directoryEmployees
      .filter((employee) => employee.departmentId === profile.department_id)
      .map((employee) => ({
        id: employee.id,
        fullName: employee.name,
        jobTitle: employee.role,
        departmentId: employee.departmentId,
        email: employee.email,
        location: employee.location,
        employmentStatus: 'active',
      }))
    : directoryEmployees.map((employee) => ({
      id: employee.id,
      fullName: employee.name,
      jobTitle: employee.role,
      departmentId: employee.departmentId,
      email: employee.email,
      location: employee.location,
      employmentStatus: 'active',
    }))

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
      {canManage && (
        <AdminRecordManager
          title="Employee administration"
          records={permittedRecords}
          fields={[
            { name: 'fullName', label: 'Full name', required: true },
            { name: 'jobTitle', label: 'Job title', required: true },
            { name: 'departmentId', label: 'Department', required: true, options: departmentOptions.map((item) => ({ value: item.id, label: item.name })) },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'location', label: 'Location' },
            { name: 'employmentStatus', label: 'Employment status', defaultValue: 'active', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
          ]}
          onCreate={(data) => employeeService.create(data)}
          onUpdate={(id, data) => employeeService.update(id, data)}
          onDelete={(id) => employeeService.remove(id)}
          allowDelete={profile?.role !== 'MANAGER'}
          label={(record) => record.fullName}
        />
      )}
    </>
  )
}
