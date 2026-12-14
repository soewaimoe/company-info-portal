
# Company Information Portal - Copilot Instructions

## 1. Project Overview

Application: Company Information Portal

Technology:
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting

Purpose:
Provide company information and role-based information management.

## 2. User Roles and Permissions

The application uses role-based access control (RBAC).

Supported roles:
- ADMIN
- HR
- MANAGER
- EMPLOYEE

Permission principles:
- ADMIN: Authorized management according to existing security policies.
- HR: Authorized HR-related management according to existing permissions.
- MANAGER: Access limited to authorized departmental information.
- EMPLOYEE: View-only access to permitted information.

IMPORTANT:
- Never assume a role has permission without checking existing authorization logic.
- Follow Firestore security rules.
- Follow existing authentication and authorization services.
- Never bypass role checks.
- Never expose unauthorized company or employee information.
- Do not grant additional permissions just to make a feature work.

## 3. Firebase Requirements

- Use the existing Firebase project and configuration.
- Use Firebase Authentication for user authentication.
- Use Cloud Firestore for application data.
- Follow existing Firestore document structures.
- Preserve realtime updates where implemented.
- Never expose Firebase Admin SDK credentials in frontend code.
- Never expose secrets or API keys in source control.
- Do not modify Firestore security rules without explicit authorization.

## 4. Coding Standards

- Use functional React components.
- Use React hooks appropriately.
- Prefer reusable components.
- Keep services separate from UI components.
- Follow the existing project structure.
- Maintain responsive layouts.
- Handle loading, empty, and error states.
- Avoid unnecessary dependencies.
- Use clear variable and function names.
- Maintain accessibility.

## 5. Change Management

Before modifying code:
1. Understand the requested change.
2. Inspect related components, services, and data structures.
3. Identify affected roles and permissions.
4. Identify possible security and regression risks.
5. Explain the implementation plan.

During implementation:
- Modify only relevant files.
- Preserve existing functionality.
- Do not introduce unrelated changes.
- Do not remove existing tests.
- Do not weaken security rules to pass tests.

## 6. Testing Requirements

For every source-code modification:
- Identify affected functionality.
- Generate relevant test cases.
- Include positive and negative scenarios.
- Include boundary and validation scenarios where applicable.
- Include role-based permission tests.
- Include regression tests.
- Run applicable automated tests.
- Run npm run lint.
- Run npm run build.

Never report a test as passed unless it was actually executed successfully.

## 7. Git and Pull Request Rules

- Work on feature/*, bugfix/*, or test/* branches.
- Never commit directly to main.
- Never push directly to main.
- Do not bypass branch protection.
- Do not force-push shared branches.
- Create pull requests for changes targeting main.
- Require authorized human review before merging.
- Never approve or merge your own changes.

## 8. Documentation and Reports

When modifying source code, provide:
- Change summary.
- Modified file list.
- Impact analysis.
- Generated test cases.
- Test execution results.
- Identified issues and risks.
- Recommended follow-up actions.

When requested, export test cases and execution results to Excel.

## 9. Final Validation

Before completing a task:
1. Review the modified files.
2. Run applicable tests.
3. Run npm run lint.
4. Run npm run build.
5. Report all warnings and failures honestly.
6. Summarize the final result.


## AI-Assisted Test Generation and Excel Reporting

For every source-code modification task:

1. Inspect the Git diff and understand the affected modules.
2. Read relevant existing source files, architecture, and tests.
3. Identify functional, security, authorization, validation, and regression risks.
4. Use the `test-case-generator` skill to generate test cases based on the actual code changes.
5. Save generated test cases to:
   `tests/generated/test-cases.json`
6. Use the `test-case-excel-exporter` skill to export the generated test cases.
7. Generate the Excel report at:
   `test-reports/Test_Cases.xlsx`
8. Run applicable automated tests, lint, and production build.
9. Analyze failures, identify root causes, and suggest or implement safe fixes.
10. Regenerate test cases and Excel reports when changes affect test coverage.

### Required skills

- Test generation: `.github/skills/test-case-generator/SKILL.md`
- Excel export: `.github/skills/test-case-excel-exporter/SKILL.md`

### Python requirements

- Use Python 3 through the `py` launcher on Windows.
- Use `openpyxl` for Excel generation.
- Export using:
  `py .github/skills/test-case-excel-exporter/scripts/export-to-excel.py`

### Reporting rules

- Never claim tests passed without execution evidence.
- Never invent actual test results.
- Keep failed and blocked tests visible.
- Never weaken Firebase security rules to make tests pass.
- Never grant users permissions beyond the existing role-based authorization policy.
- Never commit or push directly to `main`.
- Require human review and approval through a pull request.