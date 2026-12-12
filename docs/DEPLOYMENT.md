# Firebase Hosting Deployment

No deployment is performed without explicit approval.

```sh
npm install
npm run build
npx firebase-tools login
npx firebase-tools use company-info-portal
npx firebase-tools deploy --only firestore,hosting
```

GitHub Actions validates builds and security rules. The manual Firebase Hosting workflow requires the `FIREBASE_TOKEN` secret and a selected `preview` or `production` environment.
