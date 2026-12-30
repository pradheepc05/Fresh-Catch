# FRESH CATCH

**Seafood Sales, Inventory, and Management System**

FRESH CATCH is a full-stack seafood commerce and operations management platform built to streamline online seafood sales, cold-chain inventory tracking, order processing, delivery dispatch, and business administration.

Managing perishable seafood across suppliers, cold-storage batches, orders, and deliveries often leads to stock discrepancies, expired batches, and fragmented workflows. FRESH CATCH brings these operations into one unified system with three role-separated web applications—**Admin**, **Supervisor**, and **Client**—powered by a centralized **Fastify** REST API and **PostgreSQL** database.

---

## Key Objectives and Benefits

- **Separate Role-Based Operations:** Dedicated portals and authentication scopes for administrators, operations supervisors, and customers.
- **Cold-Chain Freshness & Stock Tracking:** Monitor inventory batches, low-stock thresholds, expiry windows, and stock movement history.
- **Streamlined Order Fulfilment:** Handle guest and registered customer orders with status transitions, stock reservation/restoration on cancellation, invoices, and delivery tracking.
- **Centralized Data & Reporting:** Store platform data in PostgreSQL with analytics dashboards and CSV/Excel/PDF export utilities.
- **Resilient Performance:** Optional Redis caching for frequently accessed catalog and reporting endpoints with automatic fallback when Redis is unavailable.

---

## Actual Project Features

### Admin Portal (`frontend/admin`, port `1000`)

- **Dashboard & Analytics:** Revenue totals, order status summaries, payment breakdowns, category revenue, and best-selling products.
- **Product & Category Management:** Create, edit, delete, and toggle visibility for seafood products and manage categories.
- **Inventory & Low-Stock Management:** View batch freshness levels, adjust stock with reason logging, and restock products.
- **Order & Customer Management:** View all orders, update delivery statuses, assign delivery staff, view customers, and toggle customer block status.
- **Suppliers, Payments & Coupons:** Full CRUD for suppliers, read-only payment summaries derived from orders, and coupon creation/deletion.
- **Review Moderation:** Approve, reject, mark spam, reply to, or delete customer reviews.
- **Supervisors & Security:** Create and delete `SUPERVISOR` accounts, inspect login history, audit logs, and the RBAC permissions matrix.
- **Reports & Exports:** Daily, weekly, monthly, sales, and inventory reports with CSV, Excel (`xlsx`), and PDF (`jspdf`) export utilities.
- **Settings & Alerts:** Manage website/store settings and view live expiry, low-stock, and pending order alerts.

### Supervisor Portal (`frontend/supervisor`, port `3000`)

- **Operations Dashboard:** Overview of total orders, pending dispatch, delivered orders, and low-stock alerts.
- **Order Processing:** View customer orders and update order status and assigned delivery staff.
- **Harbour Deliveries:** Track and update delivery statuses and assignments.
- **Inventory Operations:** View inventory batches with freshness details and record stock adjustments.
- **Operational Inventory Report:** View total batches, low-stock batches, expiring batches, and stock movement counts (financial sales reports are restricted to `ADMIN`).

### Client Storefront (`frontend/client`, port `5000`)

- **Storefront Browsing:** Home, shop, categories, offers, recipes, about, and contact views.
- **Product Details:** Quick-view modal showing product details and pricing.
- **Shopping Cart & Wishlist:** Slide-out cart drawer and wishlist managed client-side. *(Backend `GET /api/v1/cart` and `GET /api/v1/wishlist` currently return stub responses.)*
- **Checkout:** Supports both authenticated customers and guest checkout without login (`POST /api/v1/orders`).
- **Authentication & Profile:** Customer registration, login, logout, profile updates, and password changes.
- **Orders & Tracking:** View personal order history, invoices, and delivery tracking (enforced per customer ownership on the API).

### Authentication & Security

- Role-scoped login endpoints issuing HS256 JWTs (`iss: fresh-catch-api`) with distinct audiences (`fresh-catch-admin`, `fresh-catch-supervisor`, `fresh-catch-client`).
- Password hashing using Node.js `crypto.scryptSync` with random 16-byte salts and `crypto.timingSafeEqual`.
- Access and refresh token separation, refresh token rotation, and in-memory `jti` revocation on logout.
- Cross-role logins are rejected with `403 Forbidden`; unauthenticated access to protected routes returns `401 Unauthorized`.
- Input validation with **Zod**, CORS handling via `@fastify/cors`, and rate limiting via `@fastify/rate-limit`.

### Database & Caching

- **PostgreSQL** runtime persistence through a `pg.Pool` connection pool (`backend/api/src/database/pgClient.ts`).
- Automatic startup health check, data hydration, and serialized transactional sync (`syncStateToPostgres`) via `backend/api/src/database/store.ts`.
- **Optional Redis** caching (`ioredis`) for products, categories, dashboard stats, freshness summaries, and reports. Gracefully falls back when Redis is unreachable.

---

## Technology Stack

| Layer | Technologies |
|:--|:--|
| **Frontend** | React 19, TypeScript, Vite 6, TanStack Query 5, Tailwind CSS 4 |
| **UI, Charts & Exports** | `lucide-react`, `recharts`, `motion`, `jspdf`, `jspdf-autotable`, `xlsx` |
| **Backend** | Node.js, TypeScript, Fastify 5, `@fastify/cors`, `@fastify/rate-limit`, `@fastify/static` |
| **Validation** | Zod 4 |
| **Database** | PostgreSQL (`pg` driver at runtime) |
| **Schema / ORM Definition** | Prisma schema (`database/schema.prisma`, 26 models) — *note: `prisma` and `@prisma/client` are not installed in `package.json`; runtime queries use `pg` directly* |
| **Caching** | Redis (`ioredis`, optional with fallback) |
| **API Architecture** | REST API (`/api/v1`) with Vite dev proxy (`/api` → `http://localhost:4000`) |
| **Development Tools** | `tsx`, `esbuild`, Docker Compose (PostgreSQL 16 + Redis 7), npm |

---

## Project Architecture

In development, `npm run dev` starts the Fastify API (`:4000`) and all three Vite dev servers (`:1000`, `:3000`, `:5000`). Each frontend proxies `/api` requests to the Fastify backend, which enforces authentication/RBAC, optionally checks Redis cache, and persists data to PostgreSQL.

```text
  Admin (:1000)      Supervisor (:3000)      Client (:5000)
        │                    │                     │
        └────────────────────┼─────────────────────┘
                      Vite /api proxy
                             │
                             ▼
                  Fastify REST API (:4000)
               Auth/RBAC · Catalog · Operations
                 │                        │
                 ▼                        ▼
        Redis Cache (optional)       PostgreSQL (pg)
```

### Folder Structure

```text
Fresh-Catch/
├── assets/                          # Shared logo assets
├── backend/
│   └── api/
│       ├── src/
│       │   ├── apiServer.ts         # Production API-only server entry
│       │   ├── fastifyApp.ts        # Fastify app setup, health, plugins, routes
│       │   ├── productionApp.ts     # Fastify app with static SPA serving
│       │   ├── server.ts            # Dev launcher (API + 3 Vite servers)
│       │   ├── config/env.ts        # Zod-validated environment configuration
│       │   ├── database/
│       │   │   ├── pgClient.ts      # PostgreSQL pool, load & transactional sync
│       │   │   └── store.ts         # In-memory state mirror & write serializer
│       │   ├── plugins/
│       │   │   ├── auth.plugin.ts   # JWT hooks, RBAC guards, order ownership
│       │   │   └── errorHandler.ts  # Global error handler
│       │   ├── routes/
│       │   │   ├── auth.fastify.ts        # Role-scoped auth & profile endpoints
│       │   │   ├── catalog.fastify.ts     # Products, categories, customers, suppliers, coupons, reviews, payments
│       │   │   └── operations.fastify.ts  # Inventory, orders, deliveries, alerts, reports
│       │   ├── services/
│       │   │   └── cache.service.ts # Optional Redis caching service
│       │   └── utils/               # Freshness logic, ID generation, scrypt/JWT helpers
│       └── test/
│           └── productionApp.test.ts # Automated test for productionApp
├── database/
│   ├── schema.prisma                # Prisma PostgreSQL schema (26 models)
│   ├── schema.sql                   # SQL schema reference
│   ├── migrate-json-to-pg.ts        # Legacy JSON backup & PostgreSQL import script
│   ├── migrations/                  # SQL migration files
│   ├── seed/                        # Seed scripts (`index.ts`, `seed.sql`)
│   └── backups/                     # Legacy JSON migration backups
├── docs/
│   ├── PROJECT.md                   # Project documentation
│   └── ARCHITECTURE.md              # Architecture documentation
├── documentation/
│   ├── FUNCTIONAL_TEST_CHECKLIST.md
│   └── PROJECT_AUDIT_REPORT.md
├── frontend/
│   ├── admin/                       # Admin dashboard (Vite/React, port 1000)
│   ├── supervisor/                  # Supervisor portal (Vite/React, port 3000)
│   └── client/                      # Customer storefront (Vite/React, port 5000)
├── packages/
│   ├── api-client/                  # Shared API client & location service
│   └── shared/                      # Shared types, schemas, constants & export utils
├── docker-compose.yml               # Local PostgreSQL 16 + Redis 7 containers
├── .env.example                     # Environment variable template
├── package.json                     # Dependencies and npm scripts
├── tsconfig.json                    # TypeScript configuration & path aliases
└── README.md
```

---

## Installation and Setup

### Prerequisites

- **Node.js** and **npm**
- **PostgreSQL** (local installation or Docker Compose)
- *(Optional)* **Redis** for response caching

### Step-by-Step Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/pradheepc05/Fresh-Catch.git
   cd Fresh-Catch
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start PostgreSQL (and optional Redis)**

   If using Docker Compose:

   ```bash
   docker compose up -d
   ```

   Otherwise, ensure your local PostgreSQL server is running and create a database (for example, `fresh_catch_db`).

4. **Create `.env` from `.env.example`**

   On Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS / Linux:

   ```bash
   cp .env.example .env
   ```

5. **Configure database connection**

   Open `.env` and set `DATABASE_URL` to your PostgreSQL connection string (must start with `postgresql://` or `postgres://`). Replace the placeholder JWT secrets and demo passwords with your own local values.

6. **Run database migrations**

   Apply the SQL schema migration to your PostgreSQL database. For example, using `psql`:

   ```bash
   psql "$DATABASE_URL" -f database/migrations/20261229210000_application_schema/migration.sql
   ```

   `package.json` also defines `npm run prisma:migrate` and `npm run prisma:generate` if you have the Prisma CLI installed globally or locally via `npx prisma`.

   If migrating data from a legacy `backend/api/src/database/database.json` file, run:

   ```bash
   npm run db:migrate:json
   ```

7. **Start the development server**

   ```bash
   npm run dev
   ```

8. **Open the application**

   | Application | URL |
   |:--|:--|
   | Admin Portal | `http://localhost:1000` |
   | Supervisor Portal | `http://localhost:3000` |
   | Client Storefront | `http://localhost:5000` |
   | API Health Check | `http://localhost:4000/api/v1/health` |

---

## Environment Variables

Copy `.env.example` to `.env` and configure the values for your environment. **Never commit `.env` or real secrets to Git.**

| Variable | Purpose |
|:--|:--|
| `NODE_ENV` | Runtime mode (`development`, `test`, or `production`). |
| `PORT` | Port for the Fastify API (default `4000`). |
| `ADMIN_PORT` | Dev server port for Admin portal (default `1000`). |
| `SUPERVISOR_PORT` | Dev server port for Supervisor portal (default `3000`). |
| `CLIENT_PORT` | Dev server port for Client storefront (default `5000`). |
| `CORS_ORIGIN` | Comma-separated allowed CORS origins used in production. |
| `VITE_API_URL` | Public API base URL exposed to the Vite frontend bundle (`/api/v1`). |
| `DATABASE_URL` | Required PostgreSQL connection URI (`postgresql://...` or `postgres://...`). |
| `REDIS_URL` | Optional Redis connection URL (defaults to `redis://localhost:6379`). |
| `REDIS_DEFAULT_TTL` | Default Redis cache TTL in seconds (default `60`). |
| `JWT_SECRET` | Secret used to sign access tokens. Must be replaced in production. |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens. Must be replaced in production. |
| `JWT_EXPIRES_IN` | Access token expiration (default `8h`). |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration (default `7d`). |
| `RATE_LIMIT_MAX` | Maximum API requests per window (default `200`). |
| `RATE_LIMIT_WINDOW` | Rate limit window duration (default `1 minute`). |
| `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` | Optional local dev Admin account credentials (ignored in production). |
| `DEMO_SUPERVISOR_EMAIL` / `DEMO_SUPERVISOR_PASSWORD` | Optional local dev Supervisor account credentials (ignored in production). |
| `DEMO_CLIENT_EMAIL` / `DEMO_CLIENT_PASSWORD` | Optional local dev Client account credentials (ignored in production). |

---

## Running the Project

### Development

```bash
npm run dev
```

Starts the Fastify API and all three Vite development servers (`Admin`, `Supervisor`, `Client`) together.

### Build & Production

```bash
# Type-check with TypeScript
npm run lint

# Build all three frontends and the API bundle (dist/)
npm run build

# Or build only the API server bundle (dist/api-server.cjs)
npm run build:api

# Start the production API-only server
npm start
```

Individual frontend builds are also available: `npm run build:admin`, `npm run build:supervisor`, and `npm run build:client`. Use `npm run clean` to remove `dist/`.

---

## API Documentation

Base URL: `/api/v1` (auth routes are also mounted at `/api/auth`).

### System & Administration

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| `GET` | `/` | Root API status message | Public |
| `GET` | `/api/health` | Basic API health check | Public |
| `GET` | `/api/v1/health` | Detailed health (PostgreSQL & Redis status) | Public |
| `GET` | `/api/v1/database/stats` | Table counts, uptime, and cache status | `ADMIN` |
| `GET` | `/api/v1/audit-logs` | Retrieve audit logs | `ADMIN` |
| `GET` / `PUT` | `/api/v1/settings` | Read or update store settings | `ADMIN` |
| `POST` | `/api/v1/system/reset` | Reset database to default state & clear cache | `ADMIN` |

### Authentication

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| `POST` | `/api/v1/auth/admin/login` | Admin portal login (`fresh-catch-admin`) | Public |
| `POST` | `/api/v1/auth/supervisor/login` | Supervisor portal login (alias `/staff/login`) | Public |
| `POST` | `/api/v1/auth/customer/login` | Customer portal login (`fresh-catch-client`) | Public |
| `POST` | `/api/v1/auth/login` | Generic login (defaults to `CUSTOMER` unless role given) | Public |
| `POST` | `/api/v1/auth/customer/register` | Register new customer account (alias `/register`) | Public |
| `GET` / `PUT` | `/api/v1/auth/profile` | Get or update current user profile | Authenticated |
| `PUT` | `/api/v1/auth/change-password` | Change current user password | Authenticated |
| `POST` | `/api/v1/auth/logout` | Revoke current access/refresh token IDs | Public / Auth |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token and issue new tokens | Refresh Token |
| `GET` | `/api/v1/auth/history` | View admin/staff login history | `ADMIN` |
| `GET` | `/api/v1/auth/rbac-matrix` | Retrieve RBAC permissions matrix | `ADMIN`, `SUPERVISOR` |

### Catalog, Users, Suppliers, Coupons & Reviews

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| `GET` | `/api/v1/products` | List all products (Redis-cached) | Public |
| `GET` | `/api/v1/products/:id` | Get a single product | Public |
| `POST` / `PUT` / `DELETE` | `/api/v1/products` (`/:id`) | Create, update, or delete a product | `ADMIN` |
| `GET` | `/api/v1/categories` | List all categories (Redis-cached) | Public |
| `POST` / `PUT` / `DELETE` | `/api/v1/categories` (`/:id`) | Create, update, or delete a category | `ADMIN` |
| `GET` | `/api/v1/customers` (alias `/users`) | List customers | `ADMIN` |
| `PUT` | `/api/v1/customers/:id/toggle-block` | Block/unblock customer (alias `/users/:id/toggle-block`) | `ADMIN` |
| `GET` | `/api/v1/roles` | List system roles and scopes | `ADMIN` |
| `GET` / `POST` / `DELETE` | `/api/v1/supervisors` (`/:id`) | List, create, or delete supervisor accounts | `ADMIN` |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/v1/suppliers` (`/:id`) | Manage seafood suppliers | `ADMIN` |
| `GET` | `/api/v1/coupons` | List coupons (active only for non-admin) | Public / `ADMIN` |
| `POST` / `DELETE` | `/api/v1/coupons` (`/:id`) | Create or delete a coupon | `ADMIN` |
| `GET` | `/api/v1/reviews` | List reviews (approved only for non-admin) | Public / `ADMIN` |
| `PUT` / `DELETE` | `/api/v1/reviews/:id` | Moderate/reply or delete a review | `ADMIN` |
| `GET` | `/api/v1/payments` | List payment summaries from orders | `ADMIN` |
| `GET` | `/api/v1/cart`, `/api/v1/wishlist` | Stub endpoints (managed client-side) | Public |

### Inventory, Orders, Deliveries, Alerts & Reports

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| `GET` | `/api/v1/inventory` | List inventory batches with freshness metadata | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/inventory/movements` | List stock movement history | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/inventory/freshness` | Batch freshness summary (Redis-cached) | `ADMIN`, `SUPERVISOR` |
| `PUT` | `/api/v1/inventory/:id` | Adjust inventory stock & log movement | `ADMIN`, `SUPERVISOR` |
| `POST` | `/api/v1/inventory/restock` | Restock product inventory | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/orders` | List all orders (staff) or own orders (`CUSTOMER`) | Authenticated |
| `GET` | `/api/v1/orders/:id` | Get order details (ownership checked for `CUSTOMER`) | Authenticated |
| `GET` | `/api/v1/orders/:id/invoice` | Get order invoice JSON | Authenticated |
| `GET` | `/api/v1/orders/:id/tracking` | Get order delivery tracking & history | Authenticated |
| `POST` | `/api/v1/orders` | Place order (supports guest & customer checkout) | Public / Auth |
| `PUT` | `/api/v1/orders/:id/status` | Update order status (restores stock on cancel) | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/deliveries` | List delivery dispatch queue | `ADMIN`, `SUPERVISOR` |
| `PUT` | `/api/v1/deliveries/:id/status` | Update delivery status & assigned staff | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/notifications` | List live expiry, low-stock & order alerts | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/notifications/alerts` | Alert summary counts and list | `ADMIN`, `SUPERVISOR` |
| `POST` | `/api/v1/notifications/read` | Mark one or all alerts as read | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/dashboard/stats` | Dashboard metrics (alias `/reports/stats`, cached) | `ADMIN`, `SUPERVISOR` |
| `GET` | `/api/v1/reports/sales` | Financial sales report (Redis-cached) | `ADMIN` |
| `GET` | `/api/v1/reports/inventory` | Operational inventory valuation report (cached) | `ADMIN`, `SUPERVISOR` |

---

## Database

FRESH CATCH uses **PostgreSQL** at runtime via `pg.Pool` (`backend/api/src/database/pgClient.ts`).

### Prisma Schema

The relational contract in `database/schema.prisma` defines **26 models**:

- **Accounts & RBAC:** `RolePermission`, `User`, `Admin`, `Customer`, `Address`
- **Catalog & Supply:** `Category`, `Supplier`, `Product`, `InventoryBatch`, `StockMovement`, `Purchase`, `PurchaseItem`
- **Commerce & Fulfilment:** `Coupon`, `Order`, `OrderItem`, `Payment`, `Invoice`, `Delivery`, `CartItem`, `WishlistItem`, `Review`
- **Operations & System:** `Notification`, `WebsiteSetting`, `AdminHistory`, `AuditLog`, `ReadAlert`

### Migrations

- SQL migration files are stored in `database/migrations/` (including `20261229210000_application_schema/migration.sql` and `001_initial_schema.sql`).
- `database/schema.sql` contains a base SQL DDL reference.
- `npm run db:migrate:json` backs up a legacy JSON datastore to `database/backups/` and imports it into PostgreSQL in a transaction.
- `npm run prisma:generate` and `npm run prisma:migrate` are configured in `package.json`, though the Prisma CLI/client packages are not currently listed in `package.json`.

---

## Testing

### Available Verification Commands

```bash
# TypeScript type-checking across frontend, backend, shared packages, and seeds
npm run lint

# Bundle and run the production Fastify app test suite (requires PostgreSQL)
npm run test:api
```

`npm run test:api` runs `backend/api/test/productionApp.test.ts` using Node's built-in test runner (`node --test`). It verifies `/api/v1/health`, `/api/v1/products`, `401` on protected admin routes, `400` validation errors, `404` API handling, SPA routing for Client/Admin/Supervisor, and `500` error handling.

### Verifying the Running Application

1. Check the API health endpoint:
   ```bash
   curl http://localhost:4000/api/v1/health
   ```
   Confirm `"status": "healthy"` and `"database": { "mode": "PostgreSQL", "connected": true }`.
2. Open the three portals (`http://localhost:1000`, `http://localhost:3000`, `http://localhost:5000`) and confirm products load on the Client storefront and login works on each portal with its matching role.

---

## Documentation

- [Project Documentation](docs/PROJECT.md)
- [Architecture Documentation](docs/ARCHITECTURE.md)

---

## Repository Information

- **Project Name:** FRESH CATCH
- **Description:** Full-stack seafood sales, inventory, and management system with Admin, Supervisor, and Client applications, Fastify REST API, and PostgreSQL database.
- **Repository:** https://github.com/pradheepc05/Fresh-Catch.git
# Fresh-Catch
