import { supabase } from '../lib/supabase'

function throwOnError({ data, error }) {
  if (error) throw error
  return data
}

function toCompany(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    fullName: row.full_name,
    tagline: row.tagline,
    description: row.description,
    founded: String(row.founded_year ?? '—'),
    employees: row.employee_count,
    departments: row.department_count,
    locations: row.locations_count,
    website: row.website,
    industry: row.industry,
    headquarters: row.headquarters,
    address: row.address,
    phone: row.phone,
    email: row.email,
  }
}

function toEmployee(row) {
  const department = row.department
  const initials = row.full_name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return {
    id: row.id,
    name: row.full_name,
    role: row.job_title || 'Team member',
    department: department?.name || 'Unassigned',
    departmentId: row.department_id,
    location: row.location || 'Remote',
    email: row.email || '',
    initials,
    color: row.color || department?.color || 'blue',
  }
}

export async function getPortalData() {
  const companyRows = throwOnError(
    await supabase.from('companies').select('*').order('created_at').limit(1),
  )
  const company = companyRows[0]
  if (!company) {
    return { company: null, departments: [], employees: [], announcements: [], contacts: [] }
  }

  const [departments, employees, announcements, contacts] = await Promise.all([
    supabase.from('departments').select('*').eq('company_id', company.id).order('name'),
    supabase
      .from('employees')
      .select('id, full_name, job_title, email, phone, location, color, department_id, department:departments(name, color)')
      .eq('company_id', company.id)
      .order('full_name'),
    supabase
      .from('announcements')
      .select('id, category, title, excerpt, author, featured, created_at')
      .eq('company_id', company.id)
      .eq('published', true)
      .order('created_at', { ascending: false }),
    supabase.from('contacts').select('*').eq('company_id', company.id).order('created_at'),
  ])

  const departmentRows = throwOnError(departments)
  const employeeRows = throwOnError(employees)
  const announcementRows = throwOnError(announcements)
  const contactRows = throwOnError(contacts)

  return {
    company: toCompany(company),
    departments: departmentRows.map((row) => ({
      id: row.id,
      name: row.name,
      lead: row.lead_name || 'Team lead to be announced',
      employees: row.member_count,
      icon: row.icon,
      color: row.color,
      description: row.description || '',
    })),
    employees: employeeRows.map(toEmployee),
    announcements: announcementRows.map((row) => ({
      id: row.id,
      category: row.category,
      title: row.title,
      excerpt: row.excerpt,
      author: row.author,
      featured: row.featured,
      date: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        .format(new Date(row.created_at)),
    })),
    contacts: contactRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description || '',
      email: row.email || '',
      phone: row.phone || '',
      type: row.contact_type,
      icon: row.icon || 'building',
      tone: row.tone || 'blue',
    })),
  }
}
