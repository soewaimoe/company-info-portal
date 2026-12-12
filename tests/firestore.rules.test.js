import test from 'node:test'
import fs from 'node:fs'
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'

const projectId = 'company-info-portal-test'
let testEnv

test.before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: fs.readFileSync('firestore/firestore.rules', 'utf8'),
    },
  })
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    await setDoc(doc(db, 'users/admin'), { uid: 'admin', fullName: 'Admin', role: 'ADMIN', active: true })
    await setDoc(doc(db, 'users/hr'), { uid: 'hr', fullName: 'HR', role: 'HR', active: true })
    await setDoc(doc(db, 'users/manager'), { uid: 'manager', fullName: 'Manager', role: 'MANAGER', departmentId: 'engineering', active: true })
    await setDoc(doc(db, 'users/employee'), { uid: 'employee', fullName: 'Employee', role: 'EMPLOYEE', departmentId: 'engineering', active: true })
    await setDoc(doc(db, 'employees/engineering-employee'), { fullName: 'Engineering Employee', departmentId: 'engineering', userId: 'employee' })
    await setDoc(doc(db, 'employees/sales-employee'), { fullName: 'Sales Employee', departmentId: 'sales', userId: 'sales-user' })
    await setDoc(doc(db, 'announcements/published'), { title: 'Published', published: true })
    await setDoc(doc(db, 'announcements/draft'), { title: 'Draft', published: false })
  })
})

test.after(async () => {
  await testEnv?.cleanup()
})

test('anonymous users cannot read portal data', async () => {
  const db = testEnv.unauthenticatedContext().firestore()
  await assertFails(getDoc(doc(db, 'companies/main')))
})

test('active employee can read published announcements but not drafts', async () => {
  const db = testEnv.authenticatedContext('employee').firestore()
  await assertSucceeds(getDoc(doc(db, 'announcements/published')))
  await assertFails(getDoc(doc(db, 'announcements/draft')))
})

test('manager can read only the own department employee record', async () => {
  const db = testEnv.authenticatedContext('manager').firestore()
  await assertSucceeds(getDoc(doc(db, 'employees/engineering-employee')))
  await assertFails(getDoc(doc(db, 'employees/sales-employee')))
})

test('employee cannot update another employee', async () => {
  const db = testEnv.authenticatedContext('employee').firestore()
  await assertFails(updateDoc(doc(db, 'employees/engineering-employee'), { fullName: 'Changed' }))
})

test('browser cannot create or promote users', async () => {
  const db = testEnv.authenticatedContext('admin').firestore()
  await assertFails(setDoc(doc(db, 'users/new-admin'), { role: 'ADMIN', active: true }))
})

test('custom claims can enforce admin role independently of a mismatched users document', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'users/claimed-admin'), {
      role: 'EMPLOYEE',
      active: true,
    })
  })
  const db = testEnv.authenticatedContext('claimed-admin', { role: 'ADMIN' }).firestore()
  await assertSucceeds(setDoc(doc(db, 'companies/main'), { name: 'Main' }))
})
