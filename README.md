# I GYMHOLIC 2.0

Marketing website for I GYMHOLIC 2.0 (Santosh Nagar, Hyderabad), built with Vite 7 + React 19, Express 4, tRPC 11 and Drizzle/MySQL.

## Project layout

- `client/` — React SPA (`/`, `/admin`, `/qr-menu`) and static assets in `client/public/` (served at `/media/*`).
- `server/` — Express API (tRPC at `/api/trpc`, admin login, platform config, optional Manus OAuth).
- `api/index.ts` — Vercel serverless entry point for all `/api/*` routes.
- `server/_core/app.ts` — shared API-only Express app used by both the local server and `api/index.ts`.
- `drizzle/` — MySQL schema and SQL migrations.
- `vercel.json` — Vercel build, output directory and routing configuration.

## Local development

```bash
pnpm install
cp .env.example .env   # fill in the values you need
pnpm dev               # http://localhost:3000 (PORT overrides)
```

Other scripts:

- `pnpm check` — TypeScript type check.
- `pnpm test` — Vitest unit tests.
- `pnpm build` — Vite client build to `dist/public/` plus the local Node server bundle at `dist/index.js`.
- `pnpm build:static` — Vite client build only (used by Vercel).
- `pnpm db:migrate` — apply checked-in migrations to `DATABASE_URL`.
- `pnpm db:push` — generate and apply new schema changes.

To test the production build locally:

```bash
pnpm build
NODE_ENV=production PORT=4173 node dist/index.js
```

## Deploying to Vercel

The repository is ready for Vercel. Import the GitHub repository in Vercel (or run `vercel --prod` with the Vercel CLI); no manual build settings are required because `vercel.json` defines:

- **Install command:** `pnpm install --frozen-lockfile`
- **Build command:** `pnpm build:static`
- **Output directory:** `dist/public`
- **Framework:** Vite
- **Routing:** `/api/*` goes to the `api/index.ts` serverless function; all other paths fall back to `/index.html` so `/admin`, `/qr-menu` and refreshes on any URL work.

Node `22.x` is declared in `package.json` (`engines`).

### Environment variables

Set these in **Vercel → Project → Settings → Environment Variables** (for Production and Preview). All values are server-side only; do not prefix secrets with `VITE_`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Recommended | Enables password login on `/admin` for deployments outside Manus. The signing key for the admin session cookie is derived from this value, so changing it logs out existing admin sessions. |
| `DATABASE_URL` | For forms/data | MySQL connection string. Required to save membership enquiries and feedback and to show them in `/admin`. The landing page and admin login still load without it, but the forms display an error instead of pretending to save. Create the tables once with `DATABASE_URL=... pnpm db:migrate`. |
| `MANUS_*`, `OWNER_OPEN_ID` | Optional | Manus platform/OAuth integration. Only the public whitelist in `server/_core/publicConfig.ts` is sent to the browser. If `MANUS_OAUTH_PORTAL_URL` and `MANUS_PROJECT_ID` are set, the original Manus OAuth login button appears on `/admin` alongside password login. |

See `.env.example` for the full variable list.

### API endpoints

- `GET /api/health` → `{ "status": "ok" }`
- `GET /api/platform/config.js` → public runtime config for the browser
- `GET /api/admin/config` → `{ manusOAuth, passwordLogin, database }` (booleans only)
- `POST /api/admin/login` / `POST /api/admin/logout` → password admin session
- `GET /api/oauth/callback` → optional Manus OAuth callback
- `/api/trpc/*` → tRPC gym/auth routes

`/api/*` never falls through to the SPA HTML; unknown API routes return JSON 404.

## Notes

- `server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side.
- Without `DATABASE_URL`, public forms report a failure instead of showing a false success message, and `/admin` warns that the database is not connected.
