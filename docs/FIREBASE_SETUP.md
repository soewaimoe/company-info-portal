# Firebase Setup

1. Create or select a Firebase project.
2. Enable Email/Password in Firebase Authentication.
3. Create a Firestore database.
4. Copy `.env.example` to `.env.local`.
5. Set all `VITE_FIREBASE_*` values from Firebase project settings.
6. Deploy rules and indexes with `npx firebase-tools deploy --only firestore`.
7. Do not commit `.env.local` or service-account JSON.
