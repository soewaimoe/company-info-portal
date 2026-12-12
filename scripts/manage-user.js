import { initializeApp, applicationDefault, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import fs from 'node:fs/promises'

const [action, emailOrUid, roleOrPassword, fullName] = process.argv.slice(2)
const projectId = process.env.FIREBASE_PROJECT_ID
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS

if (!projectId) {
  throw new Error('FIREBASE_PROJECT_ID is required.')
}

initializeApp({
  credential: serviceAccountPath
    ? cert(JSON.parse(await fs.readFile(serviceAccountPath, 'utf8')))
    : applicationDefault(),
  projectId,
})
const auth = getAuth()
const db = getFirestore()
const allowedRoles = new Set(['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'])


if (action === 'create') {
  if (!emailOrUid || !roleOrPassword || !fullName || !process.argv[6]) {
    throw new Error(
      'Usage: npm run user:create -- <email> <password> <fullName> <role> [departmentId] [employeeId]'
    )
  }

  const password = roleOrPassword
  const role = process.argv[6]?.toUpperCase()
  const departmentId = process.argv[7] || null
  const employeeId = process.argv[8] || null

  if (!allowedRoles.has(role)) {
    throw new Error('Invalid role.')
  }

  if (role === 'EMPLOYEE' && !employeeId) {
    throw new Error('EMPLOYEE accounts require an employeeId.')
  }

  let employeeRef = null

  if (employeeId) {
    employeeRef = db.collection('employees').doc(employeeId)
    const employeeDoc = await employeeRef.get()

    if (!employeeDoc.exists) {
      throw new Error(`Employee record ${employeeId} does not exist.`)
    }

    if (
      departmentId &&
      employeeDoc.data().departmentId !== departmentId
    ) {
      throw new Error('Employee department does not match the supplied departmentId.')
    }

    if (employeeDoc.data().userId) {
      throw new Error('This employee is already linked to a user account.')
    }
  }

  const user = await auth.createUser({
    email: emailOrUid,
    password,
    displayName: fullName,
    disabled: false,
  })

  try {
    await auth.setCustomUserClaims(user.uid, { role })

    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      fullName,
      email: emailOrUid,
      role,
      departmentId,
      employeeId,
      active: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })

    if (employeeRef) {
      await employeeRef.update({
        userId: user.uid,
        updatedAt: FieldValue.serverTimestamp(),
      })
    }

    console.log(`Created ${role} user ${emailOrUid} (${user.uid})`)
  } catch (error) {
    await auth.deleteUser(user.uid)
    await db.collection('users').doc(user.uid).delete()
    throw error
  }

} else if (action === 'role') {
  const role = roleOrPassword?.toUpperCase()
  if (!emailOrUid || !allowedRoles.has(role)) throw new Error('Usage: npm run user:role -- <uid> <ADMIN|HR|MANAGER|EMPLOYEE>')
  await auth.setCustomUserClaims(emailOrUid, { role })
  await db.collection('users').doc(emailOrUid).set({
    role,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true })
  console.log(`Updated role for ${emailOrUid} to ${role}`)
} else if (action === 'disable') {
  if (!emailOrUid) throw new Error('Usage: npm run user:disable -- <uid>')
  await auth.updateUser(emailOrUid, { disabled: true })
  await db.collection('users').doc(emailOrUid).set({
    active: false,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true })
  console.log(`Disabled ${emailOrUid}`)
} else if (action === 'enable') {
  if (!emailOrUid) throw new Error('Usage: npm run user:enable -- <uid>')
  await auth.updateUser(emailOrUid, { disabled: false })
  await db.collection('users').doc(emailOrUid).set({
    active: true,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true })
  console.log(`Enabled ${emailOrUid}`)
} else {
  throw new Error('Unknown action. Use create, role, disable, or enable.')
}
