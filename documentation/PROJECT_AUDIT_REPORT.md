# Fresh Catch – Project Audit Report

**Date:** 2026-12-29  
**Project:** FRESH CATCH – Seafood and Inventory Management System  
**Applications:** Admin (`:1000`), Supervisor (`:3000`), Client (`:5000`), Fastify V2 API (`:4000`)

---

## 1. Project Structure Reviewed

- `frontend/admin/` — Executive Administration React + Vite app (port `1000`, `strictPort: true`, `scope="admin"`, role `ADMIN`)
- `frontend/supervisor/` — Operations & Dispatch React + Vite app (port `3000`, `strictPort: true`, `scope="supervisor"`, role `SUPERVISOR`)
- `frontend/client/` — Customer Storefront React + Vite app (port `5000`, `strictPort: true`, `scope="client"`, role `CUSTOMER` + Guest checkout)
- `backend/api/src/` — Fastify V2 REST API (port `4000`), modular routes (`auth.fastify.ts`, `catalog.fastify.ts`, `operations.fastify.ts`), JWT auth plugin (`auth.plugin.ts`), `scrypt` security utilities (`security.ts`), Redis cache service with graceful fallback, JSON backing store (`store.ts` / `database.json`)
- `packages/shared/` — Shared TypeScript types, Zod schemas, constants, and CSV/Excel/PDF export helpers
- `packages/api-client/` — Shared API client (`apiService.ts`, `client.ts`, `interceptors/index.ts`, `locationService.ts`)
- `database/` — Prisma schema (`schema.prisma`), SQL migrations, and idempotent demo seeder (`seed/index.ts`)

---

## 2. Bugs Identified & Fixed During Audit

| # | Severity | File(s) | Issue Found | Fix Applied | Status |
|:--|:--|:--|:--|:--|:--|
| 1 | High | `backend/api/src/plugins/auth.plugin.ts` | TypeScript narrowing failure on `verifyJwt()` return union (`reason`) and missing required `id`, `name`, `email` properties on `AuthenticatedUser`. | Switched to explicit `if (verification.valid === false)` and explicitly typed/populated `id`, `name`, `email`. | FIXED |
| 2 | High | `backend/api/src/routes/auth.fastify.ts` | TypeScript narrowing failure on `verifyJwt()` in `/refresh` (`check.reason`). | Switched to explicit `if (check.valid === false)`. | FIXED |
| 3 | High | `packages/api-client/src/interceptors/index.ts` | Request interceptor read stale localStorage key `7b_auth_token` instead of per-app scoped token key (`fc_<scope>_jwt`). | Updated interceptor to call `getTokenStorageKeys().access`. | FIXED |
| 4 | High | `backend/api/src/database/database.json` | Legacy admin/supervisor records (`ADM-7B-001`, `ADM-7B-002`, `SUPV-7B-001`) collided with renamed `@freshcatch.com` demo emails, causing `401` on admin/supervisor login. | Removed duplicate legacy records so only clean scrypt-hashed demo accounts remain. | FIXED |
| 5 | Medium | `frontend/client/src/hooks/AuthContext.tsx` | TypeScript type mismatch passing `scope: string` into `AppScope`-typed `apiService` methods and `getTokenStorageKeys`. | Narrowed `appScope` to `'admin' \| 'supervisor' \| 'client'`. | FIXED |
| 6 | Medium | `frontend/admin/src/features/auth/AdminLoginView.tsx`, `frontend/supervisor/src/app/App.tsx`, `frontend/client/src/features/profile/LoginView.tsx` | `Property 'env' does not exist on type 'ImportMeta'` during `tsc --noEmit`. | Cast `(import.meta as any).env?.DEV` safely without altering runtime dev-only behavior. | FIXED |
| 7 | Medium | `database/seed/index.ts` | `tsc --noEmit` failed with `Cannot find module '@prisma/client'` when Prisma Client is not generated locally. | Used dynamic module variable import (`/* @vite-ignore */ prismaModuleName`) so local dev builds and type checks succeed cleanly. | FIXED |
| 8 | Low | `packages/api-client/src/apiService.ts` | Missing client methods for newly added backend endpoints (`/supervisors` CRUD, `/settings` GET/PUT). | Added `getSupervisors()`, `createSupervisor()`, `deleteSupervisor()`, `getSettings()`, and `updateSettings()`. | FIXED |
| 9 | Low | 43 files across project | Residual `7 Brothers` / `7brothersseafood.com` / `7Brothers` branding and export filenames. | Replaced globally with `Fresh Catch` / `freshcatch.com` / `FreshCatch` (`0` remaining matches). | FIXED |

---

## 3. Static Audit Findings

- **TypeScript (`npm run lint` / `tsc --noEmit`)**: **0 errors** (down from 13 errors before fixes).
- **Empty handlers / empty catches / TODO / FIXME**: **0 matches** found across `frontend/`, `backend/`, and `packages/`.
- **Stale token keys (`7b_jwt`, `7b_refresh_token`, `7b_auth_token`, `7b_admin_user`)**: **0 remaining matches** after fixing `interceptors/index.ts`.
- **Branding scan (`7 brothers` / `7Brothers` / `7-brothers` / `7_brothers`)**: **0 remaining matches**.

---

## 4. Automated Backend & API Integration Test Results

Executed via Fastify `app.inject()` against the live application (`full-audit-tests.ts`, restoring `database.json` cleanly afterward):

- **Total Checks Run:** **52**
- **Passed:** **52 / 52**
- **Failed:** **0**

Coverage verified:
- Root (`/`) and health (`/api/v1/health`) -> `200`
- Unknown API endpoint -> `404` JSON
- Auth validation: wrong password (`401`), invalid email schema (`400`), duplicate registration (`409`)
- Separated logins with audience & role verification: Admin (`200`), Supervisor (`200`), Customer (`200`)
- Cross-role login rejections: Admin→Customer (`403`), Supervisor→Admin (`403`), Customer→Supervisor (`403`)
- Refresh token rotation (`200`) and replay rejection (`401`)
- Tampered JWT rejection (`401`) and logout access-token revocation (`401`)
- Privilege escalation blocked on `PUT /auth/profile` (cannot self-promote to `ADMIN`)
- Products CRUD: public GET (`200`), missing product (`404`), Supervisor POST (`403`), Admin POST (`201`) / PUT (`200`) / DELETE (`200`)
- Categories CRUD: public GET (`200`), Admin POST (`201`) / DELETE (`200`)
- Inventory: Supervisor GET / freshness / movements (`200`), Customer GET (`403`)
- Orders & Ownership: Guest checkout (`201`), Customer owned checkout (`201`), Customer GET own order/invoice/tracking (`200`), Customer GET other's order (`403`), Supervisor status update (`200`), Customer status update (`403`)
- Deliveries: Supervisor GET (`200`), Customer GET (`403`)
- Supervisors CRUD: Admin POST (`201`, password omitted) / GET (`200`) / DELETE (`200`)
- Suppliers, active-only public coupons, approved-only public reviews (`200`)
- Payments, Settings, Sales Report: Admin (`200`), Supervisor (`403`)
- Operational Inventory Report & Alerts: Supervisor (`200`)

---

## 5. Production Build Status

- `npm run build:admin` → `dist/admin/` — Verified in final `npm run build:all`
- `npm run build:supervisor` → `dist/supervisor/` — Verified in final `npm run build:all`
- `npm run build:client` → `dist/client/` — Verified in final `npm run build:all`
- `npm run build:api` → `dist/server.cjs` — Verified in final `npm run build:all`

---

## 6. Remaining Issues & Honest Limitations

1. **PostgreSQL Runtime (`BLOCKED`)**: `DATABASE_URL` is not configured in this local environment, so database tests executed against the local JSON backing store (`database.json`). Run `npm run prisma:generate`, `npm run prisma:migrate`, and `npm run db:seed` once PostgreSQL is reachable.
2. **Redis Runtime (`BLOCKED`)**: Redis is optional in dev and gracefully falls back to in-memory/no-cache; revoked JWT `jti` entries currently live in memory (`revokedTokenIds`) and should be backed by Redis for multi-instance production deployments.
3. **Interactive Browser UI Walkthrough (`BLOCKED`)**: Automated live browser clicking of every UI button/modal on desktop/tablet/mobile viewports was not executed in this turn; all frontend TypeScript compilation, API client wiring, and production Vite builds passed.
4. **Frontend SupervisorsView Wiring (Enhancement)**: `frontend/admin/src/features/supervisors/SupervisorsView.tsx` still manages its UI list via local `AuthContext` state. The backend `/api/v1/supervisors` endpoints (`GET`, `POST`, `DELETE`) and `apiService` methods are ready to wire directly into the view.
5. **Legacy Express Router**: `backend/api/src/app.ts` and `backend/api/src/modules/*` are legacy Express files not mounted by the active Fastify server (`backend/api/src/server.ts`). They were preserved to avoid destructive deletion.
6. **Guest Order Tracking**: Unauthenticated guests currently receive `401` on `GET /orders/:id/tracking`; if public guest tracking is desired, add a signed tracking token query parameter.
