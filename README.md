# Northstar Company Portal

A responsive company information portal backed by Supabase. Users sign in to view the company profile, departments, employee directory, contacts, and published announcements. The portal remains intentionally view-only: administrator and employee accounts have the same read access, and no client write privileges or editing UI are provided.

## Local development

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the Supabase project. Only a publishable key belongs in frontend configuration; never put a `service_role` or secret key in a `VITE_` variable.
2. For a hosted Supabase project, apply the migration in `supabase/migrations/`, then run `supabase/seed.sql` once in the SQL Editor to load the sample company data. For local Supabase with the CLI and Docker installed, `supabase start` and `supabase db reset` apply migrations and the configured seed automatically.
3. Create employee accounts in Supabase Authentication. A database trigger creates each account's `profiles` row with the employee role. The app does not expose public sign-up.
4. Start the portal:

   ```sh
   npm ci
   npm run dev
   ```

The Supabase Auth URL configuration must include the local app URL and deployed Vercel domains. Configure email/password authentication in the Supabase dashboard. The seed content is illustrative; replace it with approved company information before production.

## Data access and roles

The `admin` and `employee` roles are stored in `profiles`. RLS allows authenticated users to read the company directory and published announcements, and each user can read only their own profile. Anonymous users have no table grants. Authenticated users—including accounts with the admin role—have no insert, update, or delete privileges, in keeping with this view-only application's access policy.

To mark a trusted account as an administrator, find its user UUID in Supabase Authentication and run this in the SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = '<auth-user-uuid>';
```

Changing the role does not grant editing access. Review `supabase/tests/portal_rls.test.sql` and run `supabase test db` against the local Supabase stack to verify the database grants and RLS setup.

## CI and Vercel

- `.github/workflows/ci.yml` runs `npm ci`, Oxlint, and the production build on `main`, `develop`, and pull requests targeting those branches.
- When Vercel secrets are configured, pushes to `main` deploy to production and pushes to `develop` deploy to preview. It skips deployment if the Vercel secrets are not present. Connect the GitHub repository in Vercel to get its native preview deployment for pull requests.
- Create/link the Vercel project and add these GitHub Actions repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`. The IDs are available in the linked project's `.vercel/project.json`. Configure the two Supabase `VITE_` variables in Vercel's Preview and Production environments; do not store Supabase secret/service-role keys in GitHub or browser code.
- `vercel.json` sends client-side routes to the Vite SPA entry point.

## Available commands

- `npm run dev` — start Vite
- `npm run lint` — run Oxlint
- `npm run build` — create a production build
- `npm run preview` — preview the production build locally
- `supabase test db` — run the SQL permission tests against a local Supabase stack
