# Tax Office Workspace

## Goal
Replace the blank home screen with a practical tax-office workspace inspired by common KDK Spectrum workflows, while keeping the interface original.

## Build
- Create a staff sign-in and a post-login dashboard with a searchable client list, return status, key work counts, and client profile navigation.
- Give each client editable sections for annual income, loans, properties, family, business, insurance, and debts, using clearly labeled fictional sample records.
- Add an admin-only Excel upload area and ensure its access is enforced by account roles and storage policies, not only hidden UI.
- Use Lovable Cloud email/password sign-in, with separate admin and employee roles and no staff profile table, matching the confirmed preference.
- Add page-specific metadata and responsive layouts; validate the principal screens and role-gated upload behavior.

## Technical details
- Keep the app on TanStack Start, using the existing Cloud client and `src/start.ts` bearer middleware.
- Store roles in a separate `public.user_roles` table; scope client records to assigned employees and admins, and protect uploaded workbooks with a private bucket.
- Use fictitious demo client content. Create demo staff accounts only through managed account provisioning; never place working credentials in browser code.
- If managed account provisioning is unavailable, leave account creation clearly identified as a setup step rather than presenting fake credentials as working logins.