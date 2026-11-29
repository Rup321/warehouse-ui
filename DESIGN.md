# Design notes

## 1. Interpretation of the brief

The warehouse is a 5×5 grid (A–E × 1–5). A1 is a transfer point that never stores a pallet; the other 24 cells each hold at most one pallet. "Loading" represents palletization at A1 followed by an instantaneous shuttle transfer to a storage location; "unloading" represents the reverse, and the pallet leaves warehouse stock entirely (no intermediate "pallet sitting at A1" state to model, per the brief's note that A1 is transient).

Three roles, enforced on both the API and the UI:

| Role | Can |
| --- | --- |
| Admin | Everything below, plus create/edit/deactivate users and assign roles |
| Auditor | View map, pallet details, shuttle status; view the dashboard (read-only) |
| Technician | View map, pallet details, shuttle status; load/unload pallets |

## 2. Architecture

```mermaid
flowchart LR
    subgraph UI["warehouse-ui (React + TS)"]
        Pages["Pages: Map / Shuttle / Dashboard / Users"]
        AuthCtx["AuthContext (JWT in localStorage)"]
        ApiClient["axios client (refresh-and-retry)"]
    end
    subgraph API["warehouse-api (Django REST Framework)"]
        Views["Thin views"]
        Services["services.py: LoadPalletOperation / UnloadPalletOperation"]
        Perms["permissions.py: IsAdmin / IsAuditorOrAdmin / IsTechnicianOrAdmin"]
        ORM["Django ORM"]
    end
    DB[(SQLite / managed Postgres)]

    Pages --> AuthCtx --> ApiClient
    ApiClient -- "JWT Bearer" --> Views
    Views --> Perms
    Views --> Services
    Services --> ORM
    ORM --> DB
```

**Backend**: two Django apps. `accounts` owns `UserProfile` (role) and auth/user-management endpoints. `warehouse` owns `Location`, `Pallet`, `PalletMovement`, `Shuttle`, `DailyOccupancySnapshot`, and the load/unload/dashboard endpoints. Business logic for load/unload lives in `warehouse/services.py` as two classes sharing a `PalletOperation` abstract base — views stay thin HTTP adapters that parse/validate input, call a service, and translate its result or `OperationError` into a response. This keeps the occupancy/duplicate-pallet checks and the audit-log write in one place, testable without going through HTTP, and makes adding a future operation (e.g. a hypothetical "relocate") additive rather than a rewrite.

**Frontend**: feature-folder structure (`src/features/{map,shuttle,dashboard,users,auth}`), a single typed API layer (`src/api/*`, one module per resource, all typed against `src/api/types.ts`), and a `ProtectedRoute` guard component that every role-gated route reuses instead of duplicating role checks per page.

## 3. Data model

```mermaid
erDiagram
    USER ||--|| USERPROFILE : has
    LOCATION ||--o| PALLET : "stores (0 or 1)"
    LOCATION ||--o{ PALLETMOVEMENT : "history at"
    USER ||--o{ PALLETMOVEMENT : performs
    SHUTTLE {
        string identifier
        string status
        int battery_percentage
    }
    USERPROFILE {
        string role
    }
    LOCATION {
        string code PK
        string col
        int row
        bool is_transfer_point
    }
    PALLET {
        string pallet_number
        string barcode
        string item_name
        int quantity
    }
    PALLETMOVEMENT {
        string action
        string pallet_number
        string location_code
        datetime timestamp
    }
```

`Pallet` rows only exist while a pallet is actually in the warehouse — unloading **deletes** the row (the brief's "leaves warehouse stock"), after first writing a `PalletMovement` audit record. This is why `pallet_number` can carry a simple `unique=True` constraint on `Pallet` (only *active* pallets are rows) while still allowing the same pallet number to be reused later once it's left the building — a real-world pattern for reusable pallets.

## 4. Key workflows

**Load** (`POST /api/pallets/load/`, technician/admin):

```mermaid
sequenceDiagram
    participant UI
    participant API
    participant DB
    UI->>API: pallet_number, barcode, item_name, quantity, location_code
    API->>DB: SELECT location FOR UPDATE
    alt location is A1
        API-->>UI: 400 "A1 is the transfer point"
    else location occupied
        API-->>UI: 409 "already occupied"
    else pallet_number already active elsewhere
        API-->>UI: 409 "already active in the warehouse"
    else ok
        API->>DB: INSERT Pallet, INSERT PalletMovement(LOAD)
        API-->>UI: 201 {location}
    end
```

The `SELECT ... FOR UPDATE` (via Django's `select_for_update()` inside `transaction.atomic`) is the concrete answer to "think through... the consequences of user actions": two technicians submitting a Load for the same location at the same instant will serialize on the row lock, so the second one reliably gets a `409` instead of a silent overwrite or a duplicate pallet.

**Unload** (`POST /api/pallets/unload/`) is the mirror: locks the location, 400s if it's A1, 409s if already free, else writes the UNLOAD movement and deletes the `Pallet` row.

## 5. Permissions

Enforced identically in two places by design, not duplicated logic: three small DRF `BasePermission` classes (`IsAdmin`, `IsAuditorOrAdmin`, `IsTechnicianOrAdmin`) gate every non-public endpoint, and the UI's `ProtectedRoute` + conditional rendering hide controls the current role can't use. The UI enforcement is for a good experience, not security — the API is the actual boundary, verified by both the Django test suite (permission-denial tests) and the Playwright suite (role-gated routes/controls).

User removal is a **soft delete** (`is_active=False` via `DELETE /api/users/{id}/`), not a row deletion — `PalletMovement.performed_by` would otherwise dangle or need to be nulled out, losing audit history. "Remove user access" in the brief is satisfied (they can no longer log in) without destroying the audit trail.

## 6. The auditor dashboard's 7-day chart

`GET /api/dashboard/history/` returns 7 entries, oldest to newest. **The 6 days before today** come from a seeded `DailyOccupancySnapshot` table — fixed, reproducible synthetic values written by `seed_demo` (not random per run, so re-seeding a fresh database produces identical history every time). **Today's entry is always computed live** from the current `Pallet` count, never from a snapshot — so the chart stays truthful about current state while still showing a week of trend. This is called out directly in the UI (the text under the chart) and here: if you load/unload pallets and reload the dashboard, only the last bar moves.

This was a deliberate trade-off given the brief explicitly allows "historical sample data... document how it relates to current state" — building a real day-by-day audit-derived history (deriving each day's occupancy from `PalletMovement` timestamps) was possible but added complexity disproportionate to the 8-12 hour scope, for a chart whose main job is to demonstrate the shape of the feature.

## 7. Validation & failure handling decisions

- **Quantity**: positive integer, capped at 100,000 (sanity bound, not a real warehouse capacity model).
- **Destination must be a storage location**: A1 is rejected with `400` (it's a transfer point, not a storage target) — the client never renders A1 as a Load destination option either.
- **Occupied location / duplicate active pallet number**: `409 Conflict`, not `400` — these are state conflicts, not malformed input, which matters for how a client should react (retry with different input vs. just retry).
- **Unknown location code**: `404`.
- **Errors** are DRF-standard JSON (`{"detail": "..."}` or field-error dicts); the frontend's `apiErrorMessage()` helper picks a human-readable string out of either shape for toasts.

## 8. Trade-offs and deferred work

- **No hosted deployment yet** (see UI `README.md`). Local setup is fully functional and tested.
- **No WebSocket/SSE push** for map updates — 4-second polling (paused when the tab is hidden) satisfies the brief's 5-second cross-session visibility requirement without the operational complexity of a persistent connection for a 24-cell grid.
- **Bundle is not code-split** — acceptable at this scope (single ~1MB JS chunk); would reach for route-level `lazy()` first if this grew.
- **No rate limiting** on auth endpoints — out of scope for a take-home, called out rather than silently skipped.
- **Shuttle status/battery are static stored values** with no simulation, per the brief.
