import { initializeApp, applicationDefault, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import fs from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const projectId = process.env.FIREBASE_PROJECT_ID
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS

if (!projectId) {
  throw new Error('FIREBASE_PROJECT_ID is required for seeding.')
}

const app = initializeApp({
  credential: serviceAccountPath
    ? cert(JSON.parse(await fs.readFile(serviceAccountPath, 'utf8')))
    : applicationDefault(),
  projectId,
})
const db = getFirestore(app)
const migration = (await import(new URL('../migrations/002_seed_portal_data.js', import.meta.url).href)).migration

const record = await db.collection('schema_migrations').doc(migration.id).get()
if (record.exists && record.data().status === 'completed') {
  console.log(`Seed migration ${migration.id} is already complete; rerunning idempotent data updates.`)
}
await migration.up(db)
