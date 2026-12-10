# Northstar Company Portal

A responsive, view-only portal for browsing company information, teams, employees, contact details, and announcements. All displayed content currently comes from sample data in `src/data/company.json`.

## Getting started

```sh
npm install
npm run dev
```

## Available commands

- `npm run dev` — start the Vite development server
- `npm run build` — create a production build
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint

## Portal sections

- `/` — company dashboard and recent updates
- `/company` — company overview, profile, and details
- `/departments` — department directory and team leads
- `/employees` — employee directory with search and department filters
- `/contacts` — company and department contact information
- `/announcements` — company announcements with category filters

This application is intentionally read-only. It does not provide record creation, editing, or deletion.
