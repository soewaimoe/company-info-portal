# Database Structure

Firestore collections:

- `companies`: company profile and contact details.
- `departments`: department metadata and department lead.
- `employees`: employee records and optional Firebase user links.
- `announcements`: internal updates and published-state metadata.
- `contacts`: public and internal contact points.
- `users`: Firebase UID profile, role, department, employee link, and active status.
- `schema_migrations`: migration execution history.

Relationships use string document IDs and the `departmentId`, `employeeId`, and `userId` fields. Firestore does not enforce SQL-style schemas; the UI, trusted scripts, and security rules validate writes.
