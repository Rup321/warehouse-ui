# AI usage disclosure

**Tool**: Claude Code (Claude Sonnet 5), used for planning, implementation, testing, and documentation across both repositories. No part of this submission was written without AI assistance; this file describes that work accurately rather than claiming otherwise.

## What the AI did

- Drafted the API contract (endpoints, request/response shapes, permission matrix) from the brief, then implemented both sides against it: the Django REST Framework backend (`warehouse-api`) and the React/TypeScript frontend (`warehouse-ui`).
- Wrote the Django models, services (`LoadPalletOperation`/`UnloadPalletOperation`), permissions, serializers, views, the `seed_demo`/`reset_demo` management commands, and the Django test suite.
- Wrote the React app: API client with JWT refresh, auth context/route guards, the warehouse map with polling, load/unload dialogs, shuttle page, auditor dashboard with a Recharts chart, and admin user management.
- Wrote the Playwright end-to-end test suite (`tests/*.spec.ts`) covering auth, role permissions, the load/unload workflow, the dashboard, and user management.
- Wrote this documentation set (`README.md`, `DESIGN.md`, this file) and a mermaid-diagram architecture overview.

## How it was verified (not just generated)

This was not a "generate once and ship" process — the backend and tests were run repeatedly and fixed based on real failures:

1. **Backend**: ran `python manage.py migrate`, `seed_demo` (twice, to confirm idempotency — verified identical row counts on the second run), and `python manage.py test` — 17 tests passing. Booted the real dev server and exercised every endpoint with `curl`, including the failure paths (`409` on occupied/duplicate-pallet, `400` on loading into A1, `403` on cross-role access) — this caught a real bug (global DRF pagination was wrapping `/api/locations/` in a paginated envelope instead of the plain array the frontend contract expected) that was fixed and re-verified before moving on.
2. **Frontend**: ran `npm run build` (TypeScript project-mode typecheck + Vite build) to confirm the app compiles cleanly.
3. **Integration**: booted both servers together and ran the full Playwright suite against them repeatedly. The first run surfaced several real Playwright-locator ambiguities (Mantine's password-visibility toggle button and chart legend text both matching naive `getByLabel`/`getByText` selectors) which were fixed in the test code. More importantly, the test run surfaced **two genuine application bugs**, not test bugs: Mantine's `Select` defaults to `allowDeselect`, so re-selecting an already-selected destination silently cleared the Load form's value; and the nav `NavLink`s had no real interactive role because they used `onClick` with no `href`/`component`. Both were fixed in the application source, and the suite was re-run to confirm all 12 tests pass. A final run with `PW_VIDEO=on` produced recordings of every test, which were reviewed.

## Corrections made along the way

- Fixed the pagination contract mismatch above (backend).
- Added `allowDeselect={false}` to the Load dialog's destination `Select` (frontend bug found by a real failing test, not a hypothetical).
- Added `component="button"` to nav `NavLink`s so they expose a real accessible role (frontend bug found by a real failing test).
- Corrected several Playwright locators that were ambiguous against the actual rendered Mantine DOM (test code, not application code).

## Remaining uncertainty / not independently verified beyond the above

- No hosted deployment exists yet, so cross-network behavior (CORS against a real hosted UI origin, cold starts, etc.) is undocumented beyond what's written in the READMEs' "known limitations" sections.
- The seeded 7-day occupancy history values are illustrative synthetic numbers, not derived from a simulated event log — this is called out explicitly in `DESIGN.md` rather than left implicit.
- Load testing under real concurrent write load (beyond the single automated race-safety argument via `select_for_update`) was not performed.
