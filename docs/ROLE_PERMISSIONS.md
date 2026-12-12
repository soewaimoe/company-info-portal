# Role Permissions

- `ADMIN`: manage company, departments, employees, announcements, contacts, and authorize trusted account administration.
- `HR`: manage employees, departments, and announcements; view contacts and company information.
- `MANAGER`: view the company and department records; read and manage employees only in the assigned department.
- `EMPLOYEE`: view published information and the own employee profile.

Browser code is navigation aid only. Firestore rules provide authorization. Role assignments are performed only through `scripts/manage-user.js` using the Firebase Admin SDK.
