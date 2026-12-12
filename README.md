# Northstar Company Portal

A responsive company information portal backed by Firebase. Authorized roles can view and manage the permitted company records.

## Local development

1. Copy `.env.example` to `.env.local` and set the Firebase web configuration variables.
2. Enable Email/Password authentication in Firebase Authentication.
3. Deploy Firestore rules and indexes.
4. Use the trusted Admin SDK script to provision accounts and assign roles.
4. Start the portal:

   ```sh
   npm ci
   npm run dev
   ```

## Data access and roles

Role assignments are managed through trusted Firebase processes. The browser reads the current user's role from `users/{uid}`; Firestore Security Rules provide the authoritative access control.

## CI and Firebase Hosting

- `.github/workflows/ci.yml` runs installation, linting, Firestore emulator tests, and the production build.
- `.github/workflows/firebase-hosting.yml` is manual-only and requires explicit environment selection.
- Configure the `VITE_FIREBASE_*` variables in the build environment. Never add Firebase Admin SDK private keys or service-account JSON to browser code or GitHub.

## Available commands

- `npm run dev` — start Vite
- `npm run lint` — run Oxlint
- `npm run build` — create a production build
- `npm run preview` — preview the production build locally
- `npm run test:rules` — run Firestore emulator permission tests
- `npm run db:status` — list migration status
- `npm run db:migrate` — run pending migrations
- `npm run db:seed` — seed or refresh sample content
