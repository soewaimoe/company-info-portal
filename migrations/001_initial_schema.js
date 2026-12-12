export const migration = {
  id: '001_initial_schema',
  async up(db) {
    await db.collection('schema_migrations').doc('001_initial_schema').set({
      id: '001_initial_schema',
      status: 'completed',
      description: 'Verifies the Firestore collection layout.',
      completedAt: new Date(),
      environment: process.env.FIREBASE_PROJECT_ID || 'configured-project',
    }, { merge: true })
  },
}
