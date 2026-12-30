# FRESH CATCH — Project Documentation

**Project Name:** FRESH CATCH  
**Project Type:** Seafood Sales, Inventory, and Management System

FRESH CATCH is a full-stack seafood e-commerce and operations management platform built to streamline online seafood sales, cold-chain inventory management, order processing, delivery dispatch, and business administration.

The platform is organized into three independent React frontend applications (**Admin**, **Supervisor**, and **Client**), a centralized **Fastify** REST API backed by **PostgreSQL** (with optional **Redis** caching), and shared TypeScript packages.

---

## 1. System Overview

| Component | Directory | Default Dev Port | Role Scope |
|:--|:--|--:|:--|
| Admin Portal | `frontend/admin` | `1000` | `ADMIN` |
| Supervisor Portal | `frontend/supervisor` | `3000` | `SUPERVISOR` |
| Client Storefront | `frontend/client` | `5000` | `CUSTOMER` / Guest |
| Backend API | `backend/api` | `4000` | Shared REST API (`/api/v1`) |
| Shared Package | `packages/shared` | — | Shared types, schemas, constants, and export utilities |
| API Client Package | `packages/api-client` | — | Shared HTTP client and endpoint wrappers |

## 2. Roles and Capabilities

### Admin (`frontend/admin`)

- **Dashboard & Analytics:** Revenue, order metrics, payment breakdown, category revenue, and top-selling products (`DashboardView`, `BestSellersView`).
- **Product & Category Management:** Create, update, delete, and manage seafood products, pricing, visibility, and categories (`ProductsView`, `CategoriesView`).
- **Inventory Management:** Monitor batches, freshness status, low-stock alerts, stock adjustments, and restocking (`InventoryView`, `LowStockView`).
- **Order & Customer Management:** Process order statuses, assign delivery staff, view customer records, and toggle customer block status (`OrdersView`, `CustomersView`).
- **Suppliers, Payments & Coupons:** Manage suppliers, view order-derived payment records, and manage discount coupons (`SuppliersView`, `PaymentsView`, `CouponsView`).
- **Review Moderation:** Approve, reject, reply to, or delete customer reviews (`ReviewsView`).
- **Supervisors & Security:** Create and remove `SUPERVISOR` accounts, view audit logs, login history, and RBAC matrix (`SupervisorsView`, `SecurityView`).
- **Reports & Exports:** Daily, weekly, monthly, and sales/inventory reports with CSV, Excel (`xlsx`), and PDF (`jspdf`) export utilities (`ReportsView`, `DailyReportView`, `WeeklyReportView`, `MonthlyReportView`).
- **Settings & Notifications:** Store/website settings and live expiry, low-stock, and pending order alerts (`SettingsView`, `WebsiteView`, `NotificationsView`).

### Supervisor (`frontend/supervisor`)

- **Operations Dashboard:** Summary of total orders, pending dispatch, delivered orders, and low-stock alerts.
- **Customer Orders:** View incoming orders and update order status and assigned delivery staff.
- **Harbour Deliveries:** Coordinate dispatch and delivery status updates (`DeliveriesView`).
- **Inventory Stock:** View inventory batches, freshness status, and perform stock adjustments.
- **Operational Reports:** Scoped inventory batch, low-stock, expiring-soon, and stock movement counts (financial sales reports remain Admin-only).

### Client / Guest (`frontend/client`)

- **Storefront & Discovery:** Home showcase, shop catalog, categories, offers, recipes, about, and contact views.
- **Product Details:** Product quick-view modal with details and pricing.
- **Cart & Wishlist:** Slide-out shopping cart drawer and wishlist (managed client-side; backend `/api/v1/cart` and `/api/v1/wishlist` currently return stub responses).
- **Checkout:** Supports both authenticated customers and guest checkout without login (`POST /api/v1/orders`).
- **Account & Order Tracking:** Customer registration, login, profile management, own order history, invoice view, and order tracking.

## 3. Technology Stack

| Layer | Technologies |
|:--|:--|
| Frontend | React 19, TypeScript, Vite 6, TanStack Query, Tailwind CSS 4 |
| UI & Charts | `lucide-react`, `recharts`, `motion` |
| Exports | `jspdf`, `jspdf-autotable`, `xlsx` |
| Backend | Node.js, TypeScript, Fastify 5, `@fastify/cors`, `@fastify/rate-limit`, `@fastify/static` |
| Validation | Zod 4 |
| Database | PostgreSQL (via `pg` connection pool at runtime), Prisma schema (`database/schema.prisma`) |
| Caching | Redis via `ioredis` (optional, graceful fallback) |
| Build & Tooling | `tsx`, `esbuild`, Docker Compose, npm |

## 4. Setup and Running

See the root [README.md](../README.md) for full step-by-step installation, environment variables, database setup, and API documentation.

```bash
npm install
copy .env.example .env
docker compose up -d
npm run dev
```

## 5. Related Documentation

- [Root README](../README.md)
- [Architecture Documentation](ARCHITECTURE.md)
