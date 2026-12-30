/**
 * Fresh Catch — JSON-to-PostgreSQL Migration Script
 *
 * Reads the legacy JSON datastore (`backend/api/src/database/database.json`),
 * creates a timestamped backup under `database/backups/`, and imports all
 * records into PostgreSQL using `syncStateToPostgres`.
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import {
  disconnectPostgres,
  getPgPool,
  syncStateToPostgres,
} from '../backend/api/src/database/pgClient';
import type { DatabaseSchema } from '../backend/api/src/database/store';

const sourcePath = path.join(process.cwd(), 'backend', 'api', 'src', 'database', 'database.json');
const backupDir = path.join(process.cwd(), 'database', 'backups');

async function main() {
  if (!fs.existsSync(sourcePath)) {
    console.error(`Source database file not found: ${sourcePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(sourcePath, 'utf-8');
  const data = JSON.parse(raw) as DatabaseSchema;

  // 1. Create a timestamped safety backup before migrating
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(backupDir, `database.backup.${timestamp}.json`);
  fs.writeFileSync(backupPath, raw, 'utf-8');
  console.log(`Backup created: ${backupPath}`);

  // 2. Print source counts
  const summary = {
    products: Array.isArray(data.products) ? data.products.length : 0,
    categories: Array.isArray(data.categories) ? data.categories.length : 0,
    inventory: Array.isArray(data.inventory) ? data.inventory.length : 0,
    stockMovements: Array.isArray(data.stockMovements) ? data.stockMovements.length : 0,
    orders: Array.isArray(data.orders) ? data.orders.length : 0,
    customers: Array.isArray(data.customers) ? data.customers.length : 0,
    suppliers: Array.isArray(data.suppliers) ? data.suppliers.length : 0,
    coupons: Array.isArray(data.coupons) ? data.coupons.length : 0,
    reviews: Array.isArray(data.reviews) ? data.reviews.length : 0,
    users: Array.isArray(data.users) ? data.users.length : 0,
    admins: Array.isArray(data.admins) ? data.admins.length : 0,
    adminHistory: Array.isArray(data.adminHistory) ? data.adminHistory.length : 0,
    auditLogs: Array.isArray(data.auditLogs) ? data.auditLogs.length : 0,
    settingsKeys: data.settings ? Object.keys(data.settings).length : 0,
    readAlertIds: Array.isArray(data.readAlertIds) ? data.readAlertIds.length : 0,
  };
  console.log('Source JSON record counts:');
  console.table(summary);

  // 3. Migrate into PostgreSQL inside a single transaction
  console.log('Migrating all records into PostgreSQL...');
  await syncStateToPostgres(data);

  // 4. Verify PostgreSQL row counts
  const pool = getPgPool();
  const tables = [
    'role_permissions',
    'users',
    'admins',
    'customers',
    'categories',
    'suppliers',
    'products',
    'inventory_batches',
    'coupons',
    'orders',
    'order_items',
    'payments',
    'deliveries',
    'invoices',
    'reviews',
    'website_settings',
    'admin_history',
    'audit_logs',
    'stock_movements',
    'read_alerts',
  ];
  const counts: Record<string, number> = {};
  for (const t of tables) {
    const r = await pool.query(`SELECT COUNT(*)::int AS cnt FROM "${t}"`);
    counts[t] = r.rows[0].cnt;
  }
  console.log('PostgreSQL row counts after migration:');
  console.table(counts);
  console.log('Migration to PostgreSQL completed successfully!');
}

main()
  .catch((err) => {
    console.error('Migration script failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPostgres();
  });
