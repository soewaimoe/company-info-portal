import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase'

function requireFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Please check the application environment variables.')
  }
}

function toCompany(data, id) {
  if (!data) return null
  return {
    id,
    name: data.name,
    fullName: data.fullName || data.full_name,
    tagline: data.tagline,
    description: data.description,
    founded: String(data.foundedYear ?? data.founded_year ?? '—'),
    employees: data.employeeCount ?? data.employee_count ?? 0,
    departments: data.departmentCount ?? data.department_count ?? 0,
    locations: data.locationsCount ?? data.locations_count ?? 0,
    website: data.website,
    industry: data.industry,
    headquarters: data.headquarters,
    address: data.address,
    phone: data.phone,
    email: data.email,
  }
}

function toEmployee(data, id) {
  const fullName = data.fullName || data.full_name || 'Team member'
  const initials = fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return {
    id,
    name: fullName,
    role: data.jobTitle || data.job_title || 'Team member',
    department: data.departmentName || 'Unassigned',
    departmentId: data.departmentId || data.department_id || null,
    location: data.location || 'Remote',
    email: data.email || '',
    initials,
    color: data.color || 'blue',
  }
}

function formatAnnouncementDate(timestamp) {
  if (!timestamp?.toDate) return 'Date unavailable'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(timestamp.toDate())
}

export async function getPortalData(profile = null) {
  requireFirestore()
  const employeeConstraints = [orderBy('fullName')]
  const announcementConstraints = [orderBy('createdAt')]
  if (profile?.role === 'MANAGER' && profile.department_id) {
    employeeConstraints.unshift(where('departmentId', '==', profile.department_id))
  }
  if (profile?.role === 'EMPLOYEE') {
    employeeConstraints.unshift(where('userId', '==', profile.id))
  }
  if (profile?.role === 'MANAGER' || profile?.role === 'EMPLOYEE') {
    announcementConstraints.unshift(where('published', '==', true))
  }

  const [companySnapshot, departmentSnapshot, employeeSnapshot, announcementSnapshot, contactSnapshot] = await Promise.all([
    getDocs(query(collection(db, 'companies'), orderBy('createdAt'), limit(1))),
    getDocs(query(collection(db, 'departments'), orderBy('name'))),
    getDocs(query(collection(db, 'employees'), ...employeeConstraints)),
    getDocs(query(collection(db, 'announcements'), ...announcementConstraints)),
    getDocs(query(collection(db, 'contacts'), orderBy('createdAt'))),
  ])

  const departmentDocs = departmentSnapshot.docs
  const departmentsById = new Map(departmentDocs.map((item) => [item.id, item.data()]))

  return {
    company: companySnapshot.empty
      ? null
      : toCompany(companySnapshot.docs[0].data(), companySnapshot.docs[0].id),
    departments: departmentDocs.map((item) => {
      const row = item.data()
      return {
        id: item.id,
        name: row.name,
        lead: row.leadName || row.lead_name || 'Team lead to be announced',
        employees: row.memberCount ?? row.member_count ?? 0,
        icon: row.icon,
        color: row.color,
        description: row.description || '',
      }
    }),
    employees: employeeSnapshot.docs.map((item) => {
      const row = item.data()
      return toEmployee(
        { ...row, departmentName: departmentsById.get(row.departmentId)?.name },
        item.id,
      )
    }),
    announcements: announcementSnapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter((row) => row.published === true)
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      .map((row) => ({
        id: row.id,
        category: row.category,
        title: row.title,
        excerpt: row.excerpt || row.content || '',
        author: row.author || 'Internal Communications',
        featured: row.featured,
        date: formatAnnouncementDate(row.createdAt),
      })),
    contacts: contactSnapshot.docs.map((item) => {
      const row = item.data()
      return {
        id: item.id,
        name: row.name,
        description: row.description || row.position || '',
        email: row.email || '',
        phone: row.phone || '',
        type: row.contactType || row.contact_type,
        icon: row.icon || 'building',
        tone: row.tone || 'blue',
      }
    }),
  }
}

export function watchPortalData(profile = null, onData, onError) {
  requireFirestore()
  const listeners = []
  let data = {
    company: null,
    departments: [],
    employees: [],
    employeeRows: [],
    announcements: [],
    contacts: [],
  }
  let departmentsById = new Map()
  const emitData = () => {
  const { employeeRows, ...visibleData } = data

  onData({
    ...visibleData,
    departments: [...data.departments],
    employees: [...data.employees],
    announcements: [...data.announcements],
    contacts: [...data.contacts],
  })
}

  const rebuildEmployees = () => {
    data.employees = data.employeeRows.map((item) => {
      const row = item.data()
      return toEmployee(
        { ...row, departmentName: departmentsById.get(row.departmentId)?.name },
        item.id,
      )
    })
    emitData()
  }
  const employeeConstraints = [orderBy('fullName')]
  const announcementConstraints = [orderBy('createdAt')]
  if (profile?.role === 'MANAGER' && profile.department_id) {
    employeeConstraints.unshift(where('departmentId', '==', profile.department_id))
  }
  if (profile?.role === 'EMPLOYEE') {
    employeeConstraints.unshift(where('userId', '==', profile.id))
  }
  if (profile?.role === 'MANAGER' || profile?.role === 'EMPLOYEE') {
    announcementConstraints.unshift(where('published', '==', true))
  }

  listeners.push(onSnapshot(
    query(collection(db, 'companies'), orderBy('createdAt'), limit(1)),
    (snapshot) => {
      data.company = snapshot.empty
        ? null
        : toCompany(snapshot.docs[0].data(), snapshot.docs[0].id)
      emitData()
    },
    onError,
  ))

  listeners.push(onSnapshot(
    query(collection(db, 'departments'), orderBy('name')),
    (snapshot) => {
      departmentsById = new Map(snapshot.docs.map((item) => [item.id, item.data()]))
      data.departments = snapshot.docs.map((item) => {
        const row = item.data()
        return {
          id: item.id,
          name: row.name,
          lead: row.leadName || row.lead_name || 'Team lead to be announced',
          employees: row.memberCount ?? row.member_count ?? 0,
          icon: row.icon,
          color: row.color,
          description: row.description || '',
        }
      })
      rebuildEmployees()
    },
    onError,
  ))

  listeners.push(onSnapshot(
    query(collection(db, 'employees'), ...employeeConstraints),
    (snapshot) => {
      data.employeeRows = snapshot.docs
      rebuildEmployees()
    },
    onError,
  ))

  listeners.push(onSnapshot(
    query(collection(db, 'announcements'), ...announcementConstraints),
    (snapshot) => {
      data.announcements = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((row) => row.published === true)
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
        .map((row) => ({
          id: row.id,
          category: row.category,
          title: row.title,
          excerpt: row.excerpt || row.content || '',
          author: row.author || 'Internal Communications',
          featured: row.featured,
          date: formatAnnouncementDate(row.createdAt),
        }))
      emitData()
    },
    onError,
  ))

  listeners.push(onSnapshot(
    query(collection(db, 'contacts'), orderBy('createdAt')),
    (snapshot) => {
      data.contacts = snapshot.docs.map((item) => {
        const row = item.data()
        return {
          id: item.id,
          name: row.name,
          description: row.description || row.position || '',
          email: row.email || '',
          phone: row.phone || '',
          type: row.contactType || row.contact_type,
          icon: row.icon || 'building',
          tone: row.tone || 'blue',
        }
      })
      emitData()
    },
    onError,
  ))

  return () => listeners.forEach((unsubscribe) => unsubscribe())
}
