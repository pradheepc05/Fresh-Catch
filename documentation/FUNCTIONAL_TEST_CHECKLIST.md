# Fresh Catch – Functional Test Checklist

Status Legend:
- **PASS** – Working correctly (actually executed and verified).
- **FAIL** – Not working.
- **FIXED** – Problem corrected and retested.
- **BLOCKED** – Could not test due to an external dependency or unexecuted interactive browser session.

---

## 1. Environment, Build & Type Safety

| Check | Status | Notes |
|:--|:--:|:--|
| TypeScript check (`npm run lint` / `tsc --noEmit`) | FIXED | Fixed 13 TS errors; now exits `0` with 0 errors. |
| Empty handlers / catches / TODO / FIXME scan | PASS | 0 matches across `frontend/`, `backend/`, `packages/`. |
| Stale token keys scan (`7b_jwt`, `7b_auth_token`, etc.) | FIXED | Fixed stale `7b_auth_token` in `packages/api-client/src/interceptors/index.ts`. |
| Branding rename (`7 Brothers` → `Fresh Catch`) | FIXED | Replaced across 43 files; 0 remaining matches. |
| Admin production build (`dist/admin`) | PASS | Vite build succeeded. |
| Supervisor production build (`dist/supervisor`) | PASS | Vite build succeeded. |
| Client production build (`dist/client`) | PASS | Vite build succeeded. |
| Backend API build (`dist/server.cjs`) | PASS | esbuild bundle succeeded. |
| Demo account seeding (`npm run db:seed`) | PASS | Idempotent; skips existing accounts; hashes with `scrypt$`. |

---

## 2. Authentication & Session Security (API Verified)

| Test Case | Status | Notes |
|:--|:--:|:--|
| Admin login (`/api/v1/auth/admin/login`) | FIXED | Deduplicated legacy `database.json` email; verified `200`, `role=ADMIN`, `aud=fresh-catch-admin`. |
| Supervisor login (`/api/v1/auth/supervisor/login`) | FIXED | Deduplicated legacy `database.json` email; verified `200`, `role=SUPERVISOR`, `aud=fresh-catch-supervisor`. |
| Customer login (`/api/v1/auth/customer/login`) | PASS | Verified `200`, `role=CUSTOMER`, `aud=fresh-catch-client`. |
| Wrong password rejection | PASS | Returns `401 Unauthorized`. |
| Invalid email schema validation | PASS | Returns `400 Bad Request`. |
| Customer registration (`/auth/customer/register`) | PASS | Returns `201`, assigns `CUSTOMER`, omits password hash. |
| Duplicate email registration | PASS | Returns `409 Conflict`. |
| Cross-role login: Admin → Customer portal | PASS | Returns `403 Forbidden`. |
| Cross-role login: Supervisor → Admin portal | PASS | Returns `403 Forbidden`. |
| Cross-role login: Customer → Supervisor portal | PASS | Returns `403 Forbidden`. |
| Cross-role login: Customer → Admin portal | PASS | Returns `403 Forbidden`. |
| Refresh token rotation (`/auth/refresh`) | PASS | Issues new token pair (`200`); old refresh token returns `401`. |
| Tampered JWT rejection | PASS | Returns `401 Unauthorized`. |
| Expired JWT rejection | PASS | Returns `401 Unauthorized`. |
| Logout revokes access token (`jti`) | PASS | Subsequent request returns `401 Unauthorized`. |
| Profile update blocks privilege escalation (`role: ADMIN`) | PASS | Role remains `CUSTOMER`. |

---

## 3. Backend API & RBAC Permissions (API Verified)

| Endpoint / Operation | Status | Notes |
|:--|:--:|:--|
| `GET /` & `GET /api/v1/health` | PASS | Returns `200` healthy JSON. |
| Unknown route (`/api/v1/nonexistent-endpoint`) | PASS | Returns `404` JSON. |
| `GET /products` & `GET /categories` (Public) | PASS | Returns `200` with catalog data. |
| `GET /products/DOES-NOT-EXIST` | PASS | Returns `404`. |
| `POST /products` (Supervisor) | PASS | Returns `403 Forbidden`. |
| `POST / PUT / DELETE /products` (Admin) | PASS | Verified `201` / `200` / `200`. |
| `POST / DELETE /categories` (Admin) | PASS | Verified `201` / `200`. |
| `GET /inventory`, `/freshness`, `/movements` (Supervisor) | PASS | Returns `200`. |
| `GET /inventory` (Customer) | PASS | Returns `403 Forbidden`. |
| `POST /orders` (Guest checkout) | PASS | Returns `201`, `isGuestOrder: true`. |
| `POST /orders` (Authenticated Customer) | PASS | Returns `201`, binds `customerId`. |
| `GET /orders/:id`, `/invoice`, `/tracking` (Owner) | PASS | Returns `200`. |
| `GET /orders/:id` (Non-owner Customer) | PASS | Returns `403 Forbidden`. |
| `PUT /orders/:id/status` (Supervisor) | PASS | Returns `200`, updates status. |
| `PUT /orders/:id/status` (Customer) | PASS | Returns `403 Forbidden`. |
| `GET /deliveries` (Supervisor / Customer) | PASS | Supervisor `200`, Customer `403`. |
| `POST / GET / DELETE /supervisors` (Admin) | PASS | Returns `201` / `200` / `200`, omits password hash. |
| `GET /coupons` (Public active only) | PASS | Returns `200`. |
| `GET /reviews` (Public approved only) | PASS | Returns `200`. |
| `GET /suppliers`, `/payments`, `/settings`, `/reports/sales` (Admin) | PASS | Returns `200`. |
| `GET /payments`, `/settings`, `/reports/sales` (Supervisor) | PASS | Returns `403 Forbidden`. |
| `GET /reports/inventory`, `/notifications/alerts` (Supervisor) | PASS | Returns `200`. |

---

## 4. Database, External Dependencies & Live UI

| Check | Status | Notes |
|:--|:--:|:--|
| Local JSON store CRUD & backup/restore | PASS | All 52 integration checks ran and cleanly restored `database.json`. |
| PostgreSQL connection & Prisma migrations | BLOCKED | `DATABASE_URL` not configured in local environment. |
| Redis live caching server | BLOCKED | Redis server not running locally; graceful fallback active. |
| Interactive browser UI click-through (Desktop/Tablet/Mobile) | BLOCKED | Not executed via browser automation in this turn. |
| Admin `SupervisorsView` UI wired to backend `/supervisors` | BLOCKED | API methods added to `apiService.ts`; view still uses local state. |
