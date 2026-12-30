import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_COUPONS,
  INITIAL_REVIEWS,
} from '../../../../packages/shared/src/constants/mockData';
import { env } from '../config/env';
import { hashPassword, isPasswordHashed, normalizeRole } from '../utils/security';
import {
  checkPostgresHealth,
  disconnectPostgres,
  hasExistingPostgresData,
  loadStateFromPostgres,
  syncStateToPostgres,
} from './pgClient';

export interface DatabaseSchema {
  products: any[];
  categories: any[];
  inventory: any[];
  orders: any[];
  customers: any[];
  suppliers: any[];
  coupons: any[];
  reviews: any[];
  adminHistory: any[];
  auditLogs: any[];
  stockMovements: any[];
  readAlertIds: string[];
  settings: Record<string, any>;
  users: any[];
  admins: any[];
}

export function seedDemoAccountsIfNeeded(targetDb: DatabaseSchema): { created: string[]; skipped: string[] } {
  const created: string[] = [];
  const skipped: string[] = [];

  if (env.isProduction) {
    return { created, skipped };
  }

  if (!Array.isArray(targetDb.admins)) targetDb.admins = [];
  if (!Array.isArray(targetDb.users)) targetDb.users = [];
  if (!Array.isArray(targetDb.customers)) targetDb.customers = [];

  const nowIso = new Date().toISOString();

  const ensureStaffAccount = (
    email: string,
    password: string,
    role: 'ADMIN' | 'SUPERVISOR',
    id: string,
    name: string,
    phone: string,
    department: string,
    avatar: string,
  ) => {
    if (!email || !password) return;
    const cleanEmail = email.trim().toLowerCase();
    const exists =
      targetDb.admins.some((a: any) => String(a.email || '').toLowerCase() === cleanEmail) ||
      targetDb.users.some((u: any) => String(u.email || '').toLowerCase() === cleanEmail);
    if (exists) {
      skipped.push(cleanEmail);
      return;
    }
    targetDb.admins.push({
      id,
      name,
      email: cleanEmail,
      phone,
      password: hashPassword(password),
      role,
      department,
      profileImage: avatar,
      avatar,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    created.push(cleanEmail);
  };

  ensureStaffAccount(
    env.demoAccounts.adminEmail,
    env.demoAccounts.adminPassword,
    'ADMIN',
    'ADM-FC-DEMO-001',
    'Fresh Catch Admin',
    '+91 98765 00001',
    'System Administration',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  );

  ensureStaffAccount(
    env.demoAccounts.supervisorEmail,
    env.demoAccounts.supervisorPassword,
    'SUPERVISOR',
    'SUPV-FC-DEMO-001',
    'Fresh Catch Supervisor',
    '+91 98765 00002',
    'Operations & Dispatch',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  );

  if (env.demoAccounts.clientEmail && env.demoAccounts.clientPassword) {
    const cleanEmail = env.demoAccounts.clientEmail.trim().toLowerCase();
    const exists =
      targetDb.users.some((u: any) => String(u.email || '').toLowerCase() === cleanEmail) ||
      targetDb.admins.some((a: any) => String(a.email || '').toLowerCase() === cleanEmail);
    if (exists) {
      skipped.push(cleanEmail);
    } else {
      const clientId = 'USR-FC-DEMO-001';
      targetDb.users.push({
        id: clientId,
        name: 'Fresh Catch Customer',
        email: cleanEmail,
        phone: '+91 98765 00003',
        password: hashPassword(env.demoAccounts.clientPassword),
        role: 'CUSTOMER',
        profileImage:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        avatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        isActive: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      if (!targetDb.customers.some((c: any) => String(c.email || '').toLowerCase() === cleanEmail)) {
        targetDb.customers.push({
          id: 'CUST-FC-DEMO-001',
          name: 'Fresh Catch Customer',
          email: cleanEmail,
          phone: '+91 98765 00003',
          totalOrders: 0,
          totalSpent: 0,
          rewardPoints: 0,
          status: 'Active',
          location: 'Chennai, TN',
          joinedDate: nowIso.split('T')[0],
          address: '12 Harbour View Road, Chennai',
        });
      }
      created.push(cleanEmail);
    }
  }

  return { created, skipped };
}

function migrateAccountPasswordsAndRoles(targetDb: DatabaseSchema): boolean {
  let changed = false;

  for (const list of [targetDb.admins, targetDb.users]) {
    if (!Array.isArray(list)) continue;
    for (const acc of list) {
      const canonical = normalizeRole(acc.role);
      if (acc.role !== canonical) {
        acc.role = canonical;
        changed = true;
      }
      if (acc.password && !isPasswordHashed(acc.password)) {
        acc.password = hashPassword(String(acc.password));
        changed = true;
      }
    }
  }

  return changed;
}

export function createInitialState(): DatabaseSchema {
  const initial: DatabaseSchema = {
    products: [...INITIAL_PRODUCTS],
    categories: [...INITIAL_CATEGORIES],
    inventory: [...INITIAL_INVENTORY],
    orders: [...INITIAL_ORDERS],
    customers: [...INITIAL_CUSTOMERS],
    suppliers: [...INITIAL_SUPPLIERS],
    coupons: [...INITIAL_COUPONS],
    reviews: [...INITIAL_REVIEWS],
    users: [],
    admins: [],
    settings: {
      storeName: 'Fresh Catch',
      supportEmail: 'support@freshcatch.com',
      supportPhone: '1800-777-8888',
      freeDeliveryThreshold: 999,
      deliveryFee: 49,
      taxPercent: 5,
      coldChainTemp: '0-4°C',
      guestCheckoutEnabled: true,
    },
    adminHistory: [
      {
        id: '1',
        user: 'Fresh Catch System',
        action: 'Platform initialized with PostgreSQL storage and RBAC separation',
        ip: '127.0.0.1',
        timestamp: new Date().toISOString(),
        device: 'Server Bootstrap',
      },
    ],
    auditLogs: [
      {
        id: 'LOG-1001',
        timestamp: new Date().toISOString(),
        admin: 'System',
        action: 'SYSTEM_INITIALIZE',
        details: 'Fresh Catch PostgreSQL Store initialized with separated RBAC',
        ip: '127.0.0.1',
        severity: 'INFO',
      },
    ],
    stockMovements: [
      {
        id: 'MOV-101',
        inventoryId: 'INV-001',
        productName: 'Fresh Seer Fish / Surmai (Steaks)',
        type: 'Stock In',
        quantity: 50,
        reason: 'Harbour Catch Batch #SUR-2026-07 arrived',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        staffName: 'Fresh Catch Supervisor (SUPERVISOR)',
      },
      {
        id: 'MOV-102',
        inventoryId: 'INV-003',
        productName: 'Live Mud Crab (Medium)',
        type: 'Order Reservation',
        quantity: -2,
        reason: 'Reserved for Order #7B-9001',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        staffName: 'System Automation',
      },
    ],
    readAlertIds: [],
  };

  seedDemoAccountsIfNeeded(initial);
  return initial;
}

export let db: DatabaseSchema = createInitialState();

let initialized = false;
let pendingSave: Promise<void> = Promise.resolve();

export async function initDatabase(): Promise<void> {
  if (initialized) return;

  const healthy = await checkPostgresHealth();
  if (!healthy) {
    throw new Error('Failed to connect to PostgreSQL. Verify DATABASE_URL and that PostgreSQL is running.');
  }

  const hasData = await hasExistingPostgresData();
  if (hasData) {
    const loaded = await loadStateFromPostgres();
    const migrated = migrateAccountPasswordsAndRoles(loaded);
    const seeded = seedDemoAccountsIfNeeded(loaded);
    db = loaded;
    if (migrated || seeded.created.length > 0) {
      await syncStateToPostgres(db);
    }
    console.log('Database loaded from PostgreSQL. Total products:', db.products.length);
  } else {
    db = createInitialState();
    await syncStateToPostgres(db);
    console.log('Initialized empty PostgreSQL database with default seed data.');
  }

  initialized = true;
}

export function saveDatabase(): void {
  // Serialize writes to PostgreSQL so concurrent requests never interleave transactions
  const snapshot: DatabaseSchema = JSON.parse(JSON.stringify(db));
  pendingSave = pendingSave
    .then(() => syncStateToPostgres(snapshot))
    .catch((err) => {
      console.error('Failed to persist database changes to PostgreSQL:', err);
    });
}

export async function flushDatabase(): Promise<void> {
  await pendingSave;
}

export async function resetDatabase(): Promise<DatabaseSchema> {
  await flushDatabase();
  db = createInitialState();
  db.auditLogs = [
    {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      admin: 'System',
      action: 'SYSTEM_RESTORE',
      details: 'PostgreSQL database restored to default factory state',
      ip: '127.0.0.1',
      severity: 'WARNING',
    },
  ];
  await syncStateToPostgres(db);
  return db;
}

export { checkPostgresHealth, disconnectPostgres };
