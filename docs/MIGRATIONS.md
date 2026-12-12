# Firestore Migrations

Run migrations only in a trusted environment:

```sh
set FIREBASE_PROJECT_ID=company-info-portal
set GOOGLE_APPLICATION_CREDENTIALS=C:\secure\service-account.json
npm run db:status
npm run db:migrate
npm run db:seed
```

Migration IDs are unique and tracked in `schema_migrations`. Completed migrations are skipped. Failed migrations are recorded with an error. Seed operations merge existing documents and are idempotent.

Before production changes, export a Firestore backup or use a project snapshot. Restore with Firebase-supported export/import tooling. The previous PostgreSQL migrations are not executable Firestore migrations.
