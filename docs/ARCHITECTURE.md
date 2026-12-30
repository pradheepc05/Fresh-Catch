# FRESH CATCH — Architecture Documentation

**Project:** FRESH CATCH  
**Document:** Technical Architecture  
**Backend Framework:** Fastify 5 + TypeScript  
**Database:** PostgreSQL (`pg` pool at runtime; Prisma relational schema)

---

## 1. High-Level Architecture

FRESH CATCH uses a modular multi-app architecture with three independent Vite/React frontends communicating with a single Fastify REST API.

```text
                           FRESH CATCH
                                |
          +---------------------+---------------------+
          |                     |                     |
    ADMIN PORTAL        SUPERVISOR PORTAL      CLIENT STOREFRONT
   localhost:1000         localhost:3000        localhost:5000
          |                     |                     |
          +---------------------+---------------------+
                         Vite /api proxy
                                |
                                v
                       FASTIFY REST API
                        localhost:4000
                      (/api/v1/* routes)
                                |
          +---------------------+---------------------+
          |                     |                     |
      AUTH & RBAC         DOMAIN ROUTES         REDIS CACHE
   (scrypt + HS256 JWT)  (Catalog/Operations)   (Optional ioredis)
                                |
                                v
                           POSTGRESQL
                   (pg Pool via pgClient.ts)
```

## 2. Project Directory Structure

```text
Fresh-Catch/
├── assets/                          # Shared static assets (logo)
├── backend/
│   └── api/
│       ├── src/
│       │   ├── apiServer.ts         # Production API-only entry point
│       │   ├── fastifyApp.ts        # Fastify app builder, plugins, health, routes
│       │   ├── productionApp.ts     # Fastify app with static SPA serving
│       │   ├── server.ts            # Dev orchestrator (API + 3 Vite servers)
│       │   ├── config/env.ts        # Zod-validated environment configuration
│       │   ├── database/
│       │   │   ├── pgClient.ts      # PostgreSQL Pool, health, load & transactional sync
│       │   │   └── store.ts         # In-memory state mirror & serialized PG writes
│       │   ├── plugins/
│       │   │   ├── auth.plugin.ts   # JWT verification, RBAC guards, order ownership
│       │   │   └── errorHandler.ts  # Centralized Fastify error handling
│       │   ├── routes/
│       │   │   ├── auth.fastify.ts        # Role-scoped auth, profile, refresh, logout
│       │   │   ├── catalog.fastify.ts     # Products, categories, customers, suppliers, coupons, reviews, payments
│       │   │   └── operations.fastify.ts  # Inventory, orders, deliveries, alerts, reports
│       │   ├── services/
│       │   │   └── cache.service.ts # Optional Redis caching wrapper
│       │   └── utils/
│       │       ├── freshness.ts     # Batch freshness & stock health calculations
│       │       ├── id.ts            # ID generator
│       │       └── security.ts      # scrypt hashing & HS256 JWT sign/verify
│       └── test/
│           └── productionApp.test.ts # Node test runner suite for productionApp
├── database/
│   ├── schema.prisma                # Prisma relational schema (26 models)
│   ├── schema.sql                   # SQL DDL reference
│   ├── migrate-json-to-pg.ts        # Legacy JSON backup & PostgreSQL importer
│   ├── migrations/                  # Prisma/SQL migration files
│   ├── seed/
│   │   ├── index.ts                 # Demo account seed script
│   │   └── seed.sql                 # SQL seed data
│   └── backups/                     # Timestamped JSON migration backups
├── docs/
│   ├── PROJECT.md                   # Project documentation
│   └── ARCHITECTURE.md              # Architecture documentation
├── documentation/
│   ├── FUNCTIONAL_TEST_CHECKLIST.md
│   └── PROJECT_AUDIT_REPORT.md
├── frontend/
│   ├── admin/                       # Admin React/Vite app (port 1000)
│   ├── supervisor/                  # Supervisor React/Vite app (port 3000)
│   └── client/                      # Client React/Vite app (port 5000)
├── packages/
│   ├── api-client/                  # Shared API client & location service
│   └── shared/                      # Shared types, schemas, constants, mockData, exports
├── docker-compose.yml               # Local PostgreSQL 16 + Redis 7 services
├── .env.example                     # Environment variable template
├── package.json                     # Scripts and dependencies
├── tsconfig.json                    # Shared TypeScript config & path aliases
└── README.md
```

## 3. Runtime Architecture

### 3.1 Development Mode

Running `npm run dev` executes `tsx backend/api/src/server.ts`, which:
1. Initializes PostgreSQL connectivity and loads state via `initDatabase()`.
2. Starts the Fastify API on `PORT` (default `4000`).
3. Programmatically launches three Vite dev servers:
   - Admin: `ADMIN_PORT` (default `1000`)
   - Supervisor: `SUPERVISOR_PORT` (default `3000`)
   - Client: `CLIENT_PORT` (default `5000`)
4. Proxies all `/api` requests from each Vite server to `http://localhost:4000`.

### 3.2 Production Mode

- `npm run build` / `npm run build:all` builds:
  - `dist/admin`, `dist/supervisor`, `dist/client` (Vite builds)
  - `dist/api-server.cjs` (esbuild bundle of `backend/api/src/apiServer.ts`)
- `npm start` executes `node dist/api-server.cjs`, running the API-only Fastify server on `0.0.0.0:$PORT`.
- `backend/api/src/productionApp.ts` also supports serving all three compiled SPAs (`/` for Client, `/admin/` for Admin, `/supervisor/` for Supervisor) alongside `/api/*`.

## 4. Authentication & Security Design

- **Role Separation:** Each frontend portal uses its own login endpoint and JWT audience:
  - `ADMIN` → `fresh-catch-admin` (`POST /api/v1/auth/admin/login`)
  - `SUPERVISOR` → `fresh-catch-supervisor` (`POST /api/v1/auth/supervisor/login` or `/staff/login`)
  - `CUSTOMER` → `fresh-catch-client` (`POST /api/v1/auth/customer/login`)
- **Password Hashing:** `crypto.scryptSync` with random 16-byte salt (`scrypt$<salt>$<hash>`) verified using `crypto.timingSafeEqual`.
- **JWT Tokens:** Custom HS256 JWT implementation (`backend/api/src/utils/security.ts`) with issuer `fresh-catch-api`, access/refresh token type separation, `jti` claim, and in-memory revocation (`revokedTokenIds`) on logout and refresh rotation.
- **Authorization:** `requireAuth` (401 on missing/invalid session), `requireRoles(...)` (403 on unauthorized role or audience mismatch), and `isOrderOwner()` for customer order isolation.
- **Validation & Protection:** Zod request schemas, `@fastify/cors`, and `@fastify/rate-limit`.

## 5. Data & Caching Layer

### 5.1 PostgreSQL Runtime Persistence

- `backend/api/src/config/env.ts` validates that `DATABASE_URL` is provided and starts with `postgresql://` or `postgres://`.
- `backend/api/src/database/pgClient.ts` manages a `pg.Pool` (max 10 connections) and handles health checks, loading state, and transactional syncing (`syncStateToPostgres`).
- `backend/api/src/database/store.ts` maintains an in-memory `DatabaseSchema` snapshot hydrated from PostgreSQL at startup and serializes writes back to PostgreSQL via `saveDatabase()`.
- Note: `database/schema.prisma` defines the 26-model relational schema, and `package.json` includes `prisma:generate` / `prisma:migrate` scripts, though `prisma` and `@prisma/client` are not installed in `package.json`. Runtime API persistence uses `pg` directly.

### 5.2 Optional Redis Caching

`backend/api/src/services/cache.service.ts` wraps `ioredis` with non-blocking startup and graceful fallback. Cached keys include:
- `fc:products:all` (60s TTL)
- `fc:categories:all` (120s TTL)
- `fc:dashboard:stats` (30s TTL)
- `fc:inventory:freshness` (30s TTL)
- `fc:reports:sales` (45s TTL)
- `fc:reports:inventory` (45s TTL)

Caches are invalidated on relevant product, category, inventory, order, and delivery mutations, or by prefix on system reset.

## 6. Related Documentation

- [Root README](../README.md)
- [Project Documentation](PROJECT.md)
