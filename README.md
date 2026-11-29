# Warehouse Management System

A small warehouse management application: a 5×5 storage grid, pallet load/unload workflows, shuttle status, and an auditor dashboard with occupancy history — built as a React + TypeScript frontend against a Django REST Framework API, with role-based access (Admin / Auditor / Technician).

- **This repository (UI):** React 19 + TypeScript + Vite + Mantine + Recharts + Playwright.
- **API repository:** [`warehouse-api`](https://github.com/Rup321/warehouse-api) — Django REST Framework. See its [`README.md`](https://github.com/Rup321/warehouse-api/blob/main/README.md) for backend setup.
- **Design decisions, architecture, assumptions:** [`DESIGN.md`](./DESIGN.md)
- **AI usage disclosure:** [`AI_USAGE.md`](./AI_USAGE.md)
- **Hosted demo:** UI on Vercel, API + Postgres on Render — see "Hosting" below for URLs once deployed.

## Runtime

- Node.js **20+** (built and tested on Node 24).

## Setup

```bash
npm install
npm start
```

`npm start` runs `vite`, honouring `HOST` / `PORT` (defaults `127.0.0.1:3000`). You'll also need the API running — see the API repo's README (`python manage.py migrate --noinput && python manage.py seed_demo && python manage.py runserver 127.0.0.1:8000 --noreload`).

Demo usernames (passwords are not listed here — set via `EVAL_*` env vars, see below):

- `demo_admin` — full access
- `demo_auditor` — read-only + dashboard
- `demo_technician` — load/unload

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `HOST` | Dev server bind host | `127.0.0.1` |
| `PORT` | Dev server port | `3000` |
| `VITE_API_BASE_URL` | API base URL used by the app | — |
| `REACT_APP_API_BASE_URL` | Fallback if `VITE_API_BASE_URL` unset | — |
| `API_BASE_URL` | Second fallback | `http://127.0.0.1:8000` |

**Configuration precedence**: Vite only exposes `VITE_`-prefixed vars to browser code. `vite.config.ts` reads all three candidate names at build/dev-server start (via `loadEnv`) in the order `VITE_API_BASE_URL` → `REACT_APP_API_BASE_URL` → `API_BASE_URL`, and injects the resolved value into `import.meta.env.VITE_API_BASE_URL` for app code to read. This lets the same app satisfy an evaluator that sets any of the three names.

See `.env.example` for a local `.env` template (`npm start` picks up `.env` automatically via Vite).

## Testing

Candidate Playwright end-to-end suite, run against the real local UI + API (no mocking):

```bash
npm test
```

This runs `playwright test`. It needs both servers already running (the suite does **not** start its own `webServer`, per the evaluation contract) and reads:

- `UI_BASE_URL` / `BASE_URL` — UI origin (default `http://127.0.0.1:3000`)
- `API_BASE_URL` — API origin, used by test helpers that call the API directly for setup (default `http://127.0.0.1:8000`)
- `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD`, `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD`, `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` — demo credentials (fall back to the backend's dev defaults if unset, so the suite also runs locally with no env vars)
- `PLAYWRIGHT_JSON_OUTPUT_FILE` — JSON reporter output path (defaults to `playwright-report/results.json`)
- `PW_VIDEO` — set to `on` to force video recording on every test (default is `retain-on-failure`)

**Results as of this commit: 12/12 tests passing.** Coverage:

- `tests/auth.spec.ts` — login success, invalid credentials, logout clears session
- `tests/role-permissions.spec.ts` — auditor is read-only and blocked from user admin; technician is blocked from the dashboard; admin sees everything
- `tests/load-unload.spec.ts` — full load→view→unload workflow; an occupied location is correctly excluded from the destination picker
- `tests/dashboard.spec.ts` — stat cards, 7-day chart, and movements table render
- `tests/user-management.spec.ts` — admin creates and deactivates a user

Known gaps: no test covers concurrent load attempts racing for the same location (covered by backend unit tests instead, see the API repo), and no test exercises password-reset end-to-end beyond the API response.

## Hosting (Vercel)

`vercel.json` adds the SPA rewrite Vite's static output needs (without it, a direct link to e.g. `/dashboard` 404s on Vercel's static host, since there's no server-side router).

1. On [vercel.com](https://vercel.com), **Add New → Project**, import this repo. Vercel auto-detects the Vite preset (build command `npm run build`, output `dist`).
2. In Project Settings → Environment Variables, add `VITE_API_BASE_URL` pointing at the deployed Render API URL (see the API repo's README for Render setup).
3. Deploy. Once you have the resulting `https://*.vercel.app` URL, go back to the Render service and set its `CORS_ALLOWED_ORIGINS` env var to that URL, then redeploy the API.

## Known limitations

- **Cold starts**: Render's free web service spins down after ~15 minutes idle; the first API request after that takes ~30-60s. Vercel's static hosting has no equivalent cold start.
- **Bundle size**: the production build is a single ~1MB JS chunk (Mantine + Recharts); code-splitting would reduce this but wasn't necessary for this scope.
- See `DESIGN.md` for assumptions, validation rules, and deferred work.
