# KFM Global — Church Website & Workers' Dashboard

Kingdom Fellowship Ministry Global: public church website, role-based workers' dashboard,
and (later) a mobile app. Frontend-first: pages currently run on mock data; Supabase and
Fapshi are connected in later phases.

## Getting started

```bash
npm install        # run once, from this root folder (npm workspaces)
npm run dev        # website at http://localhost:5173
npm run build      # production build -> website/dist
npm run typecheck  # TypeScript check for all packages
```

Demo login: open `/login` and use the one-click role buttons.

## Repository layout

```
KFM/
├─ website/                 React + Vite web app (deployed to Vercel, root dir = website)
│  └─ src/
│     ├─ app/               App routes, providers, AppContext (mock state), RequirePermission
│     ├─ features/<name>/   One folder per module: pages/, components/, data/ (mock data)
│     │                     about, announcements, auth, contact, devotionals, discipleship,
│     │                     events, gallery, giving, home, livestream, logs, overview,
│     │                     sermons, staff, workers
│     ├─ components/ui/     Shared building blocks (Button, Card, Modal, DataTable, StatCard…)
│     ├─ layouts/           PublicLayout, DashboardLayout + their header/sidebar/footer
│     ├─ lib/               Small helpers
│     └─ assets/            Images, logo, video
├─ packages/shared/         @kfm/shared — used by website AND the future mobile app
│  └─ src/
│     ├─ brand.ts           Official name & colours (never hard-code the church name)
│     ├─ roles.ts           5 roles, permissions, dashboard sections per role
│     ├─ types.ts           One type per database table
│     └─ schemas.ts         Zod validation for public forms (contact, registration, giving)
├─ design/                  Original Stitch design mock-ups (reference only)
└─ (later) supabase/        SQL migrations, RLS policies, Edge Functions (Fapshi)
   (later) mobile/          Expo / React Native app
```

Import with the `@/` alias inside the website (`@/components/ui/Button`) and
`@kfm/shared` for shared code.

## Roles

| Role | Dashboard sections |
|---|---|
| Media Team | Sermons, Livestream, Service Gallery |
| Secretary | Events, Announcements, Contact Messages |
| Assistant Pastor | Devotionals, Staff & Leadership (+ discipleship & prayer on overview) |
| Senior Pastor | Overview stats, review/approve Sermons, Events, Announcements, Devotionals; Giving & Finances; Activity Logs |
| System Admin | Worker Accounts, Activity Logs |

To change who can see what, edit `ROLE_PERMISSIONS` / `DASHBOARD_SECTIONS` in
`packages/shared/src/roles.ts`; the sidebar and route guards follow automatically.

> Frontend checks are for user experience only. In the backend phase every rule above must
> also be enforced with Supabase Row Level Security, and Fapshi payments must be verified
> server-side (Edge Function + webhook), never from the browser.

## Team rules

- Talk to the team before changing shared code: `packages/shared`, `components/ui`,
  layouts, `tailwind.config.js`, authentication.
- Run `npm run build` and `npm run typecheck` before pushing.
- New code: write it in TypeScript (`.ts` / `.tsx`); existing `.jsx` files are converted as
  they are redesigned.
- Never commit `.env` files or secret keys.
