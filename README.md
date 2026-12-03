# Opportunity Hub

A private, single-user workspace for finding, tracking, and pursuing opportunities — scholarships, fellowships, grants, accelerators, pilots, partnerships, and product-specific opportunities.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS 4, and Supabase (Postgres, Auth, Row Level Security).

## What it does

- **Dashboard** with live counts, upcoming deadlines, follow-ups, discoveries, outcomes, recent activity, and a daily brief.
- **Opportunities** (personal and product) with create, detail, edit, archive, restore, safe delete, search, filters, and sorting.
- **Products** with per-product opportunity tracking and optional starter records (ProspectOS, OpenOrbit, NovrSOC).
- **Applications** with status workflow, submission details, reference numbers, follow-up and decision dates, interviews, notes, and activity history.
- **Materials** per application, with needed / in progress / ready / submitted states and file references.
- **Manual response tracking** (no inbox integration) with response type, next action, and automatic status suggestions.
- **Internal calendar and reminders** covering deadlines, follow-ups, decisions, interviews, and user reminders.
- **Notification centre** derived from live records, with per-item dismiss/restore and browser notifications where the user grants permission.
- **Archive, restore, and safe deletion** (records must be archived; linked history blocks destructive deletion).
- **Settings** for timezone, reminder lead time, notification preferences, and daily brief visibility.
- **Global search** across opportunities, products, applications, and materials.

## Requirements

- Node.js 20+ (Node 22 recommended)
- npm
- A Supabase project (URL + anon/publishable key)
- A Supabase Auth user; public registration is intentionally not part of the app

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
ALLOWED_USER_EMAILS=you@example.com
```

Optional:

```bash
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...   # used if the anon key is empty
NEXT_PUBLIC_APP_URL=http://localhost:3000
DEFAULT_TIMEZONE=Africa/Lagos
```

`ALLOWED_USER_EMAILS` is **fail-closed**. If it is missing, empty, or contains only invalid addresses, nobody can sign in. Multiple addresses are comma-separated and matched case-insensitively after trimming.

Never put a Supabase service-role key in `NEXT_PUBLIC_*`. This app uses authenticated, user-scoped access only.

## Supabase setup

1. Create a Supabase project.
2. Apply the migrations in order using the Supabase CLI:
   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```
   Or run the SQL files in `supabase/migrations/` in filename order in the SQL editor.
3. In **Authentication → Users**, create the single account whose email appears in `ALLOWED_USER_EMAILS`. Disable public sign-ups in **Authentication → Providers → Email**.
4. Confirm Row Level Security is enabled on all nine tables (the migrations enable it).
5. Copy the project URL and anon/publishable key into `.env.local`.

Migrations:

- `supabase/migrations/20261202000100_init.sql` — tables, indexes, triggers, RLS policies.
- `supabase/migrations/20261203000100_security_hardening.sql` — owner-aware composite FKs, indexes, and owner-immutability triggers.

The app does not create users, reset passwords, or manage sessions beyond Supabase Auth sign-in/sign-out.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Unauthenticated visitors are redirected to `/login`. If Supabase or the allowlist is not configured, the app renders an explanatory configuration notice instead of crashing.

## Scripts

```bash
npm run dev        # local development
npm run build      # production build
npm start          # run the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest (single run)
npm run test:watch # Vitest watch mode
```

## Routes

| Route | Purpose |
| --- | --- |
| `/login`, `/unauthorized` | Authentication |
| `/` | Dashboard |
| `/usman` | Personal opportunities |
| `/opportunities` | All opportunities |
| `/opportunities/new`, `/opportunities/[id]`, `/opportunities/[id]/edit` | Opportunity CRUD |
| `/products`, `/products/new`, `/products/[id]`, `/products/[id]/edit` | Products |
| `/applications`, `/applications/[id]` | Applications |
| `/materials`, `/materials/[id]` | Materials |
| `/calendar`, `/calendar/[id]/edit` | Internal calendar and reminders |
| `/notifications` | Notification centre |
| `/archived` | Archived opportunities and products |
| `/settings` | Workspace preferences |
| `/search` | Global search |

## Architecture notes

- Server Components perform reads through typed data helpers in `lib/data/*`; mutations use Server Actions in `lib/actions/*`.
- Every protected page and action calls `requireUser()`, which verifies Supabase Auth **and** the email allowlist. Middleware is only the first line of defence.
- All queries are scoped by `user_id`; database RLS is the second layer.
- Parent references use owner-aware composite foreign keys so a user cannot attach a child record to another user's opportunity, application, or product.
- Zod schemas validate all form input on the server. Search text is sanitised before PostgREST filters are built.
- Notifications are derived at request time from live records; there is no background worker, queue, or email delivery.
- Browser notifications use the Notification API and render only after the user grants permission and enables the setting.

## Security model

- Private single-user workspace; no registration, roles, or organisation sharing.
- Allowlist is fail-closed.
- RLS on every table, with `user_id = auth.uid()` policies.
- Composite ownership FKs plus immutability triggers on `user_id`.
- User-scoped mutations and relationship checks; service-role credentials are never used.
- Safe redirect validation on sign-in.
- Destructive deletes require archived state, confirmation, and no linked history in the cases that would destroy application records.

## Deployment (Vercel)

1. Push the repository to a Git provider and import it into Vercel.
2. Add the environment variables from `.env.example` in the Vercel project settings.
3. Apply the migrations to the production Supabase project.
4. Create the allowlisted Supabase Auth user and disable public sign-ups.
5. Deploy. The default Next.js build command (`npm run build`) is sufficient.

## Known limitations

- This workspace contains no Supabase credentials, so live database/RLS execution has not been verified here. Apply the migrations and test sign-in against your own project.
- No automated end-to-end browser tests; unit tests cover validation, allowlisting, redirect safety, search sanitisation, dates, and notification derivation.
- Browser notifications require a permission prompt and only fire while the app is open; there is no push service or background scheduler.
- `npm audit` reports two advisories in Next.js's bundled PostCSS. The available automated fix is a breaking major upgrade to Next.js 16; it has not been applied. Both are build-tool advisories, not runtime data-access flaws.
- The production build on this Windows machine falls back to Next's WebAssembly SWC binary because the installed native SWC binary mismatches the host; the build still succeeds. A clean `npm install` on the deployment platform avoids this warning.

## Handover

See `workspace/REPORT.md` for the audit, implementation log, verification results, remaining external setup, and exact next steps.
