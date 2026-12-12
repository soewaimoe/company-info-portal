import fs from 'node:fs/promises'

export const migration = {
  id: '002_seed_portal_data',
  async up(db) {
    const companyData = JSON.parse(await fs.readFile(new URL('../src/data/company.json', import.meta.url), 'utf8'))
    const now = new Date()
    const batch = db.batch()
    const companyId = 'northstar'

    batch.set(db.collection('companies').doc(companyId), {
      name: companyData.company.name,
      fullName: companyData.company.fullName,
      tagline: companyData.company.tagline,
      description: companyData.company.description,
      foundedYear: Number(companyData.company.founded),
      employeeCount: companyData.company.employees,
      departmentCount: companyData.company.departments,
      locationsCount: companyData.company.locations,
      website: companyData.company.website,
      industry: companyData.company.industry,
      headquarters: companyData.company.headquarters,
      address: companyData.company.address,
      phone: companyData.company.phone,
      email: companyData.company.email,
      createdAt: new Date(),
      updatedAt: new Date(),
    }, { merge: true })

    for (const department of companyData.departments) {
      batch.set(db.collection('departments').doc(department.id), {
        name: department.name,
        leadName: department.lead,
        memberCount: department.employees,
        icon: department.icon,
        color: department.color,
        description: department.description,
        createdAt: now,
        updatedAt: now,
      }, { merge: true })
    }

    for (const employee of companyData.employees) {
      const department = companyData.departments.find((item) => item.name === employee.department)
      batch.set(db.collection('employees').doc(String(employee.id)), {
        employeeCode: `NS-${String(employee.id).padStart(4, '0')}`,
        fullName: employee.name,
        email: employee.email,
        phone: '',
        jobTitle: employee.role,
        departmentId: department?.id || null,
        employmentStatus: 'active',
        location: employee.location,
        color: employee.color,
        userId: null,
        createdAt: now,
        updatedAt: now,
      }, { merge: true })
    }

    for (const [index, announcement] of companyData.announcements.entries()) {
      batch.set(db.collection('announcements').doc(String(announcement.id)), {
        title: announcement.title,
        content: announcement.excerpt,
        excerpt: announcement.excerpt,
        category: announcement.category,
        author: announcement.author,
        published: true,
        featured: announcement.featured || false,
        createdBy: null,
        createdAt: new Date(`2026-${12}-${String(Math.max(1, 9 - index)).padStart(2, '0')}T09:00:00Z`),
        updatedAt: new Date(),
      }, { merge: true })
    }

    for (const contact of [
      { id: 'general', name: 'General inquiries', description: 'Questions about Northstar or getting in touch.', email: 'hello@northstar.example', icon: 'building', tone: 'blue' },
      { id: 'people', name: 'People & Culture', description: 'People-related questions and employee support.', email: 'people@northstar.example', icon: 'people', tone: 'violet' },
      { id: 'partnerships', name: 'Partnerships', description: 'Explore a partnership or business opportunity.', email: 'partners@northstar.example', icon: 'partnerships', tone: 'green' },
      { id: 'press', name: 'Press & media', description: 'Media inquiries, interviews, and press resources.', email: 'press@northstar.example', icon: 'press', tone: 'amber' },
    ]) {
      batch.set(db.collection('contacts').doc(contact.id), {
        ...contact,
        createdAt: now,
        updatedAt: now,
      }, { merge: true })
    }

    await batch.commit()
    await db.collection('schema_migrations').doc('002_seed_portal_data').set({
      id: '002_seed_portal_data',
      status: 'completed',
      description: 'Seeds the existing Northstar portal content.',
      completedAt: new Date(),
      environment: process.env.FIREBASE_PROJECT_ID || 'configured-project',
    }, { merge: true })
  },
}
