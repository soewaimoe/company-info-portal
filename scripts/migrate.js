import { initializeApp, applicationDefault, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const command = process.argv[2] || 'migrate'
const projectId = process.env.FIREBASE_PROJECT_ID
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS

if (!projectId) {
  throw new Error('FIREBASE_PROJECT_ID is required for migrations.')
}
if (!serviceAccountPath && !process.env.FIREBASE_CONFIG) {
  throw new Error('Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_CONFIG for trusted migration access.')
}

const app = initializeApp({
  credential: serviceAccountPath ? cert(JSON.parse(await fs.readFile(serviceAccountPath, 'utf8'))) : applicationDefault(),
  projectId,
})
const db = getFirestore(app)

async function loadMigrations() {
  const directory = path.resolve('migrations')
  const names = (await fs.readdir(directory)).filter((name) => name.endsWith('.js')).sort()
  return Promise.all(names.map(async (name) => {
    const module = await import(pathToFileURL(path.join(directory, name)).href)
    return module.migration
  }))
}

const migrations = await loadMigrations()

if (command === 'status') {
  for (const migration of migrations) {
    const record = await db.collection('schema_migrations').doc(migration.id).get()
    console.log(`${migration.id}: ${record.exists ? record.data().status : 'pending'}`)
  }
  process.exit(0)
}

if (command !== 'migrate') {
  throw new Error(`Unknown command: ${command}`)
}

for (const migration of migrations) {
  const record = await db.collection('schema_migrations').doc(migration.id).get()
  if (record.exists && record.data().status === 'completed') {
    console.log(`Skipping completed migration ${migration.id}`)
    continue
  }
  console.log(`Running migration ${migration.id}`)
  try {
    await migration.up(db)
    console.log(`Completed migration ${migration.id}`)
  } catch (error) {
    await db.collection('schema_migrations').doc(migration.id).set({
      id: migration.id,
      status: 'failed',
      error: error.message,
      failedAt: new Date(),
      environment: projectId,
    }, { merge: true })
    throw error
  }
}
