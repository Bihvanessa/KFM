# KFM Global — Church Website & Workers' Dashboard

Kingdom Fellowship Ministry Global: public church website, role-based workers' dashboard,
and (later) a mobile app. Content, accounts and forms are saved in MongoDB Atlas through the
API in `server/`; photos and videos go to Cloudinary. Giving (Fapshi) comes later.

## Getting started

```bash
npm install        # run once, from this root folder (npm workspaces)
npm run dev        # website at http://localhost:5173 + API server at :4000
npm run build      # production build -> website/dist
npm run typecheck  # TypeScript check for all packages
```

Workers' sign-in: `/team-portal` (set in `packages/shared/src/portal.ts`). It is deliberately
not linked from the public site; workers receive it in their welcome email. While developing,
`npm run dev-accounts -w server` creates test accounts (buttons appear on the sign-in page,
only on your own computer).

## Repository layout

```
KFM/
├─ website/                 React + Vite web app (built into website/dist)
│  └─ src/
│     ├─ app/               App routes, providers, AppContext (data from the API), RequirePermission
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
│     ├─ roles.ts           6 roles, permissions, dashboard sections per role
│     ├─ types.ts           One type per database table
│     └─ schemas.ts         Zod validation for public forms (contact, registration, giving)
├─ design/                  Original Stitch design mock-ups (reference only)
├─ server/                  Hono API + Prisma (MongoDB). In production it also serves website/dist
└─ (later) mobile/          Expo / React Native app
```

Import with the `@/` alias inside the website (`@/components/ui/Button`) and
`@kfm/shared` for shared code.

## Roles

| Role | Dashboard sections |
|---|---|
| Media Team | Homepage Highlights (featured event + photo cards), Sermons, Events, Livestream, Service Gallery (publishes straight away, no approval) |
| Secretary | Event Registrations (call, add by hand, check in at the door, remove, download), Partners (partnership forms), Announcements, Contact Messages |
| Assistant Pastor | Appointments, Prayer Requests (confidential), New Visitors (connect cards), School of Spiritual Foundation, Devotionals, Staff & Leadership |
| Senior Pastor | Overview stats, reads Announcements and Devotionals; Event Registrations, Finances and Partners (read only); Activity Logs |
| Treasurer | Finances: money in and out, monthly reports (download for the committee); Partners (read only) |
| System Admin | Worker Accounts, Activity Logs |

To change who can see what, edit `ROLE_PERMISSIONS` / `DASHBOARD_SECTIONS` in
`packages/shared/src/roles.ts`; the sidebar and route guards follow automatically.

> Frontend checks are for user experience only. The server checks every rule again on each
> request (`requirePermission`), and Fapshi payments must be verified on the server, never
> from the browser.

## Design system

- Font: **Urbanist** (geometric sans) for everything; headings use `font-display` (same family, tighter tracking).
- Header: floating capsule (rigakvest-style) — round menu button + links left, logo centred, Give / Watch Live right; transparent over the hero, white capsule on scroll.
- Colours (`tailwind.config.js` → `kfm.*`): navy `#071D33`, logo blue `#1069A9`, ice `#EEF5FB`,
  and a soft red `kfm-rose #E04F5F` for main buttons only (the deep logo red is kept for alerts).
- Motion: wrap blocks in `<Reveal>` (fade/slide in on scroll), `<SplitWords>` for animated headlines,
  `<CountUp>` for numbers. Everything respects the visitor's reduced-motion setting.
- New UI uses `lucide-react` icons; brand icons are in `components/ui/SocialIcon.tsx`.

## Going online (Render)

One Render web service runs everything: the API and the website share one address, so the
sign-in cookie stays first-party. `render.yaml` holds the setup (Dashboard → New → Blueprint).

- Build: `npm ci --include=dev && npm run build` · Start: `npm start` · Health check: `/api/health`
- Values typed into Render (never into git): `DATABASE_URL`, `APP_URL` (https://…), `CLOUDINARY_URL`,
  `RESEND_API_KEY`, `MAIL_FROM`; `NODE_ENV=production` and `TRUST_PROXY=1` come from `render.yaml`.
- MongoDB Atlas → Network Access must allow Render (0.0.0.0/0, protected by the strong DB password).
- In production the server refuses to start, and says why in the log, while something unsafe is
  left: test accounts, no email key, a resend.dev sender, no upload key, http:// addresses.
- First System Admin (from your own computer, same database): `npm run create-admin -w server -- "Full Name" admin@email.com`.
  The temporary password is emailed (printed in the window until Resend is set). The admin then
  creates every other worker in the dashboard, and the test accounts are removed.
- Try the production build locally: `npm run build`, then start the API with `SERVE_WEBSITE=1`
  and open http://localhost:4000.

## Team rules

- Talk to the team before changing shared code: `packages/shared`, `components/ui`,
  layouts, `tailwind.config.js`, authentication.
- Run `npm run build` and `npm run typecheck` before pushing.
- New code: write it in TypeScript (`.ts` / `.tsx`); existing `.jsx` files are converted as
  they are redesigned.
- Never commit `.env` files or secret keys.
