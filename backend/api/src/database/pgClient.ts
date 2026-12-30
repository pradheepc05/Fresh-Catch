import pg from 'pg';
import { env } from '../config/env';
import type { DatabaseSchema } from './store';

const { Pool } = pg;

let pool: pg.Pool | null = null;

function sanitizeConnectionString(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    // node-postgres ignores/warns on Prisma's ?schema= query parameter
    parsed.searchParams.delete('schema');
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function getPgPool(): pg.Pool {
  if (!pool) {
    if (!env.databaseUrl) {
      throw new Error('DATABASE_URL is not configured. PostgreSQL is required.');
    }
    pool = new Pool({
      connectionString: sanitizeConnectionString(env.databaseUrl),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return pool;
}

export async function checkPostgresHealth(): Promise<boolean> {
  try {
    const client = getPgPool();
    await client.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

export async function disconnectPostgres(): Promise<void> {
  if (pool) {
    const current = pool;
    pool = null;
    await current.end();
  }
}

function toNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toNullableNum(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function toIsoDate(value: unknown, fallback?: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return fallback ?? new Date();
}

function toNullableDate(value: unknown): Date | null {
  if (!value) return null;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function asJson(value: unknown, fallback: unknown = []): string {
  return JSON.stringify(value ?? fallback);
}

async function deleteMissingByIds(client: pg.PoolClient, table: string, idColumn: string, ids: string[]) {
  if (ids.length === 0) {
    await client.query(`DELETE FROM "${table}"`);
    return;
  }
  await client.query(`DELETE FROM "${table}" WHERE NOT ("${idColumn}" = ANY($1::text[]))`, [ids]);
}

export async function hasExistingPostgresData(): Promise<boolean> {
  const client = getPgPool();
  const res = await client.query(`
    SELECT (
      (SELECT COUNT(*) FROM "products") +
      (SELECT COUNT(*) FROM "categories") +
      (SELECT COUNT(*) FROM "users") +
      (SELECT COUNT(*) FROM "orders") +
      (SELECT COUNT(*) FROM "website_settings")
    )::int AS total
  `);
  return (res.rows[0]?.total ?? 0) > 0;
}

export async function loadStateFromPostgres(): Promise<DatabaseSchema> {
  const p = getPgPool();

  const [
    usersRes,
    adminsRes,
    customersRes,
    categoriesRes,
    suppliersRes,
    productsRes,
    inventoryRes,
    couponsRes,
    ordersRes,
    reviewsRes,
    settingsRes,
    adminHistoryRes,
    auditLogsRes,
    stockMovementsRes,
    readAlertsRes,
  ] = await Promise.all([
    p.query('SELECT * FROM "users" ORDER BY "created_at" ASC'),
    p.query('SELECT * FROM "admins" ORDER BY "created_at" ASC'),
    p.query('SELECT * FROM "customers" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "categories" ORDER BY "display_order" ASC, "created_at" ASC'),
    p.query('SELECT * FROM "suppliers" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "products" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "inventory_batches" ORDER BY "last_updated" DESC'),
    p.query('SELECT * FROM "coupons" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "orders" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "reviews" ORDER BY "created_at" DESC'),
    p.query('SELECT * FROM "website_settings" ORDER BY "key" ASC'),
    p.query('SELECT * FROM "admin_history" ORDER BY "timestamp" DESC'),
    p.query('SELECT * FROM "audit_logs" ORDER BY "timestamp" DESC'),
    p.query('SELECT * FROM "stock_movements" ORDER BY "timestamp" DESC'),
    p.query('SELECT * FROM "read_alerts" ORDER BY "read_at" DESC'),
  ]);

  const adminByUserId = new Map<string, any>();
  for (const row of adminsRes.rows) {
    adminByUserId.set(row.user_id, row);
  }

  const users: any[] = [];
  const admins: any[] = [];
  for (const row of usersRes.rows) {
    const account: Record<string, any> = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone ?? '',
      password: row.password_hash,
      role: row.role,
      profileImage: row.profile_image ?? undefined,
      avatar: row.avatar ?? row.profile_image ?? undefined,
      isActive: row.is_active ?? true,
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
      lastLogin: row.last_login ? new Date(row.last_login).toISOString() : undefined,
    };

    const adminRow = adminByUserId.get(row.id);
    if (adminRow) {
      if (adminRow.department) account.department = adminRow.department;
      admins.push(account);
    } else {
      users.push(account);
    }
  }

  const customers = customersRes.rows.map((r) => ({
    id: r.id,
    userId: r.user_id ?? undefined,
    name: r.name,
    email: r.email ?? undefined,
    phone: r.phone ?? undefined,
    city: r.city ?? undefined,
    location: r.location ?? undefined,
    address: r.address ?? undefined,
    totalOrders: toNum(r.total_orders, 0),
    totalSpent: toNum(r.total_spent, 0),
    rewardPoints: toNum(r.reward_points, 0),
    status: r.status ?? 'Active',
    joinDate: r.join_date ?? undefined,
    joinedDate: r.joined_date ?? undefined,
    lastOrderDate: r.last_order_date ?? undefined,
    notes: r.notes ?? undefined,
  }));

  const categories = categoriesRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code ?? undefined,
    description: r.description ?? undefined,
    image: r.image ?? undefined,
    subCategories: Array.isArray(r.sub_categories) ? r.sub_categories : [],
    itemCount: toNum(r.item_count, 0),
    isHidden: Boolean(r.is_hidden),
    displayOrder: toNum(r.display_order, 0),
  }));

  const suppliers = suppliersRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    company: r.company ?? undefined,
    contactPerson: r.contact_person ?? undefined,
    email: r.email ?? undefined,
    phone: r.phone ?? undefined,
    gstNumber: r.gst_number ?? undefined,
    location: r.location ?? undefined,
    address: r.address ?? undefined,
    rating: toNum(r.rating, 4.8),
    status: r.status ?? 'Active',
    categoriesSupplied: Array.isArray(r.categories_supplied) ? r.categories_supplied : [],
    productsSupplied: Array.isArray(r.products_supplied) ? r.products_supplied : [],
    outstandingBalance: toNum(r.outstanding_balance, 0),
    totalPurchases: toNum(r.total_purchases, 0),
  }));

  const products = productsRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description ?? undefined,
    category: r.category ?? undefined,
    categoryId: r.category_id ?? undefined,
    subCategory: r.sub_category ?? undefined,
    brand: r.brand ?? undefined,
    weight: r.weight ?? undefined,
    unit: r.unit ?? undefined,
    mrp: r.mrp !== null && r.mrp !== undefined ? toNum(r.mrp) : undefined,
    originalPrice: r.original_price !== null && r.original_price !== undefined ? toNum(r.original_price) : undefined,
    sellingPrice: r.selling_price !== null && r.selling_price !== undefined ? toNum(r.selling_price) : undefined,
    discount: r.discount !== null && r.discount !== undefined ? toNum(r.discount) : undefined,
    gstPercent: r.gst_percent !== null && r.gst_percent !== undefined ? toNum(r.gst_percent) : undefined,
    barcode: r.barcode ?? undefined,
    sku: r.sku ?? undefined,
    freshnessGrade: r.freshness_grade ?? undefined,
    origin: r.origin ?? undefined,
    freshnessStatus: r.freshness_status ?? undefined,
    stockStatus: r.stock_status ?? undefined,
    stock: r.stock !== null && r.stock !== undefined ? toNum(r.stock) : undefined,
    inStock: Boolean(r.in_stock),
    stockQuantity: toNum(r.stock_quantity, 0),
    isVisible: Boolean(r.is_visible),
    isFeatured: Boolean(r.is_featured),
    isTrending: Boolean(r.is_trending),
    isBestSeller: Boolean(r.is_best_seller),
    isNewArrival: Boolean(r.is_new_arrival),
    images: Array.isArray(r.images) ? r.images : [],
    rating: toNum(r.rating, 5.0),
    totalReviews: toNum(r.total_reviews, 0),
    reviewCount: r.review_count !== null && r.review_count !== undefined ? toNum(r.review_count) : undefined,
    totalSold: toNum(r.total_sold, 0),
    supplierId: r.supplier_id ?? undefined,
    videoUrl: r.video_url ?? undefined,
  }));

  const inventory = inventoryRes.rows.map((r) => ({
    id: r.id,
    productId: r.product_id,
    productName: r.product_name,
    category: r.category ?? undefined,
    sku: r.sku ?? undefined,
    batchNumber: r.batch_number ?? undefined,
    currentStock: toNum(r.current_stock, 0),
    availableStock: toNum(r.available_stock, 0),
    reservedStock: toNum(r.reserved_stock, 0),
    minThreshold: toNum(r.min_threshold, 10),
    maxThreshold: r.max_threshold !== null && r.max_threshold !== undefined ? toNum(r.max_threshold) : undefined,
    costPrice: r.cost_price !== null && r.cost_price !== undefined ? toNum(r.cost_price) : 0,
    expiryDate: r.expiry_date ?? undefined,
    warehouseLocation: r.warehouse_location ?? undefined,
    supplierName: r.supplier_name ?? undefined,
    status: r.status ?? 'In Stock',
    lastRestocked: r.last_restocked ? new Date(r.last_restocked).toISOString() : undefined,
    lastUpdated: r.last_updated ? new Date(r.last_updated).toISOString() : new Date().toISOString(),
  }));

  const coupons = couponsRes.rows.map((r) => ({
    id: r.id,
    code: r.code,
    description: r.description ?? undefined,
    type: r.type,
    discountType: r.discount_type ?? undefined,
    value: toNum(r.value, 0),
    discountValue: r.discount_value !== null && r.discount_value !== undefined ? toNum(r.discount_value) : undefined,
    minOrderValue: toNum(r.min_order_value, 0),
    maxDiscount: r.max_discount !== null && r.max_discount !== undefined ? toNum(r.max_discount) : undefined,
    usageLimit: r.usage_limit !== null && r.usage_limit !== undefined ? toNum(r.usage_limit) : undefined,
    timesUsed: toNum(r.times_used, 0),
    usageCount: r.usage_count !== null && r.usage_count !== undefined ? toNum(r.usage_count) : undefined,
    expiryDate: r.expiry_date ?? undefined,
    validTill: r.valid_till ? new Date(r.valid_till).toISOString() : undefined,
    isActive: Boolean(r.is_active),
  }));

  const orders = ordersRes.rows.map((r) => ({
    id: r.id,
    orderNumber: r.order_number ?? undefined,
    customerId: r.customer_id ?? null,
    customerName: r.customer_name,
    customerEmail: r.customer_email ?? undefined,
    customerPhone: r.customer_phone ?? undefined,
    shippingAddress: r.shipping_address ?? undefined,
    city: r.city ?? undefined,
    pincode: r.pincode ?? undefined,
    isGuestOrder: Boolean(r.is_guest_order),
    items: Array.isArray(r.items) ? r.items : [],
    subtotal: r.subtotal !== null && r.subtotal !== undefined ? toNum(r.subtotal) : undefined,
    totalAmount: r.total_amount !== null && r.total_amount !== undefined ? toNum(r.total_amount) : 0,
    grandTotal: r.grand_total !== null && r.grand_total !== undefined ? toNum(r.grand_total) : 0,
    taxAmount: r.tax_amount !== null && r.tax_amount !== undefined ? toNum(r.tax_amount) : 0,
    deliveryFee: toNum(r.delivery_fee, 0),
    discountAmount: toNum(r.discount_amount, 0),
    deliveryStatus: r.delivery_status,
    status: r.status ?? undefined,
    paymentStatus: r.payment_status,
    paymentMethod: r.payment_method,
    trackingNumber: r.tracking_number ?? undefined,
    deliveryPartner: r.delivery_partner ?? undefined,
    estimatedDelivery: r.estimated_delivery ?? undefined,
    assignedStaff: r.assigned_staff ?? undefined,
    notes: r.notes ?? undefined,
    statusHistory: Array.isArray(r.status_history) ? r.status_history : [],
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  }));

  const reviews = reviewsRes.rows.map((r) => ({
    id: r.id,
    productId: r.product_id,
    userId: r.user_id ?? undefined,
    productName: r.product_name ?? undefined,
    customerName: r.customer_name,
    title: r.title ?? undefined,
    rating: toNum(r.rating, 5),
    comment: r.comment ?? undefined,
    status: r.status ?? 'Pending',
    adminReply: r.admin_reply ?? undefined,
    verifiedPurchase: Boolean(r.verified_purchase),
    date: r.review_date ?? undefined,
  }));

  const settings: Record<string, any> = {};
  for (const r of settingsRes.rows) {
    settings[r.key] = r.value;
  }

  const adminHistory = adminHistoryRes.rows.map((r) => ({
    id: r.id,
    user: r.actor,
    action: r.action,
    ip: r.ip ?? '127.0.0.1',
    device: r.device ?? 'Web Browser',
    timestamp: r.timestamp ? new Date(r.timestamp).toISOString() : new Date().toISOString(),
  }));

  const auditLogs = auditLogsRes.rows.map((r) => ({
    id: r.id,
    admin: r.admin ?? 'System',
    action: r.action,
    details: r.details ?? '',
    ip: r.ip ?? '127.0.0.1',
    severity: r.severity ?? 'INFO',
    timestamp: r.timestamp ? new Date(r.timestamp).toISOString() : new Date().toISOString(),
  }));

  const stockMovements = stockMovementsRes.rows.map((r) => ({
    id: r.id,
    inventoryId: r.inventory_id,
    productId: r.product_id ?? undefined,
    productName: r.product_name,
    type: r.type,
    quantity: toNum(r.quantity, 0),
    reason: r.reason,
    staffName: r.staff_name,
    timestamp: r.timestamp ? new Date(r.timestamp).toISOString() : new Date().toISOString(),
  }));

  const readAlertIds = readAlertsRes.rows.map((r) => r.alert_id);

  return {
    products,
    categories,
    inventory,
    orders,
    customers,
    suppliers,
    coupons,
    reviews,
    adminHistory,
    auditLogs,
    stockMovements,
    readAlertIds,
    settings,
    users,
    admins,
  };
}

export async function syncStateToPostgres(state: DatabaseSchema): Promise<void> {
  const client = await getPgPool().connect();
  try {
    await client.query('BEGIN');

    // 1. Seed canonical role permissions
    const roles = [
      {
        id: 'ROLE-ADMIN',
        name: 'ADMIN',
        description: 'Full administrative access to products, inventory, orders, supervisors, settings, and reports',
        permissions: ['*'],
      },
      {
        id: 'ROLE-SUPERVISOR',
        name: 'SUPERVISOR',
        description: 'Operational access to orders, permitted inventory, deliveries, and operational reports',
        permissions: ['orders:read', 'orders:update', 'inventory:read', 'inventory:update', 'deliveries:*', 'reports:inventory'],
      },
      {
        id: 'ROLE-CUSTOMER',
        name: 'CUSTOMER',
        description: 'Client storefront, cart, checkout, own profile, own orders, and order tracking',
        permissions: ['catalog:read', 'orders:own', 'profile:own'],
      },
    ];
    for (const role of roles) {
      await client.query(
        `INSERT INTO "role_permissions" ("id", "name", "description", "permissions")
         VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT ("id") DO UPDATE SET
           "name" = EXCLUDED."name",
           "description" = EXCLUDED."description",
           "permissions" = EXCLUDED."permissions"`,
        [role.id, role.name, role.description, asJson(role.permissions, [])],
      );
    }

    // 2. Users & Admins (both live in "users"; staff also have a row in "admins")
    const combinedAccounts = [
      ...(Array.isArray(state.admins) ? state.admins.map((a) => ({ account: a, isAdminTable: true })) : []),
      ...(Array.isArray(state.users) ? state.users.map((u) => ({ account: u, isAdminTable: false })) : []),
    ];
    const seenUserIds = new Set<string>();
    const seenEmails = new Set<string>();
    const validUserIds: string[] = [];
    const validAdminRowIds: string[] = [];

    for (const { account, isAdminTable } of combinedAccounts) {
      if (!account?.id || !account?.email) continue;
      const cleanEmail = String(account.email).trim().toLowerCase();
      if (seenUserIds.has(account.id) || seenEmails.has(cleanEmail)) continue;
      seenUserIds.add(account.id);
      seenEmails.add(cleanEmail);
      validUserIds.push(account.id);

      await client.query(
        `INSERT INTO "users" (
          "id", "name", "email", "phone", "password_hash", "role",
          "profile_image", "avatar", "is_active", "created_at", "updated_at", "last_login"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        ON CONFLICT ("id") DO UPDATE SET
          "name" = EXCLUDED."name",
          "email" = EXCLUDED."email",
          "phone" = EXCLUDED."phone",
          "password_hash" = EXCLUDED."password_hash",
          "role" = EXCLUDED."role",
          "profile_image" = EXCLUDED."profile_image",
          "avatar" = EXCLUDED."avatar",
          "is_active" = EXCLUDED."is_active",
          "updated_at" = EXCLUDED."updated_at",
          "last_login" = EXCLUDED."last_login"`,
        [
          String(account.id),
          String(account.name || cleanEmail),
          cleanEmail,
          account.phone ? String(account.phone) : null,
          String(account.password || account.passwordHash || ''),
          String(account.role || 'CUSTOMER'),
          account.profileImage ? String(account.profileImage) : null,
          account.avatar ? String(account.avatar) : null,
          account.isActive !== false,
          toIsoDate(account.createdAt),
          toIsoDate(account.updatedAt),
          toNullableDate(account.lastLogin),
        ],
      );

      if (isAdminTable) {
        const adminRowId = String(account.id);
        validAdminRowIds.push(adminRowId);
        await client.query(
          `INSERT INTO "admins" ("id", "user_id", "department", "created_at")
           VALUES ($1, $2, $3, $4)
           ON CONFLICT ("user_id") DO UPDATE SET
             "department" = EXCLUDED."department"`,
          [adminRowId, String(account.id), account.department ?? null, toIsoDate(account.createdAt)],
        );
      }
    }

    // Remove deleted admins / users after deleting dependent links if needed
    await deleteMissingByIds(client, 'admins', 'id', validAdminRowIds);
    await deleteMissingByIds(client, 'users', 'id', validUserIds);

    // 3. Customers
    const customers = Array.isArray(state.customers) ? state.customers : [];
    const seenCustomerUserIds = new Set<string>();
    const validCustomerIds: string[] = [];
    for (const c of customers) {
      if (!c?.id) continue;
      validCustomerIds.push(String(c.id));
      let linkedUserId: string | null = c.userId && seenUserIds.has(String(c.userId)) ? String(c.userId) : null;
      if (linkedUserId && seenCustomerUserIds.has(linkedUserId)) {
        linkedUserId = null;
      }
      if (linkedUserId) seenCustomerUserIds.add(linkedUserId);

      await client.query(
        `INSERT INTO "customers" (
          "id", "user_id", "name", "email", "phone", "city", "location", "address",
          "total_orders", "total_spent", "reward_points", "status",
          "join_date", "joined_date", "last_order_date", "notes"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
        ON CONFLICT ("id") DO UPDATE SET
          "user_id" = EXCLUDED."user_id",
          "name" = EXCLUDED."name",
          "email" = EXCLUDED."email",
          "phone" = EXCLUDED."phone",
          "city" = EXCLUDED."city",
          "location" = EXCLUDED."location",
          "address" = EXCLUDED."address",
          "total_orders" = EXCLUDED."total_orders",
          "total_spent" = EXCLUDED."total_spent",
          "reward_points" = EXCLUDED."reward_points",
          "status" = EXCLUDED."status",
          "join_date" = EXCLUDED."join_date",
          "joined_date" = EXCLUDED."joined_date",
          "last_order_date" = EXCLUDED."last_order_date",
          "notes" = EXCLUDED."notes",
          "updated_at" = CURRENT_TIMESTAMP`,
        [
          String(c.id),
          linkedUserId,
          String(c.name || 'Customer'),
          c.email ? String(c.email) : null,
          c.phone ? String(c.phone) : null,
          c.city ? String(c.city) : null,
          c.location ? String(c.location) : null,
          c.address ? String(c.address) : null,
          toNum(c.totalOrders, 0),
          toNum(c.totalSpent, 0),
          toNum(c.rewardPoints, 0),
          c.status ? String(c.status) : 'Active',
          c.joinDate ? String(c.joinDate) : null,
          c.joinedDate ? String(c.joinedDate) : null,
          c.lastOrderDate ? String(c.lastOrderDate) : null,
          c.notes ? String(c.notes) : null,
        ],
      );
    }
    await deleteMissingByIds(client, 'customers', 'id', validCustomerIds);

    // 4. Categories
    const categories = Array.isArray(state.categories) ? state.categories : [];
    const validCategoryIds: string[] = [];
    for (const cat of categories) {
      if (!cat?.id) continue;
      validCategoryIds.push(String(cat.id));
      await client.query(
        `INSERT INTO "categories" (
          "id", "name", "code", "description", "image", "sub_categories",
          "item_count", "is_hidden", "display_order"
        ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)
        ON CONFLICT ("id") DO UPDATE SET
          "name" = EXCLUDED."name",
          "code" = EXCLUDED."code",
          "description" = EXCLUDED."description",
          "image" = EXCLUDED."image",
          "sub_categories" = EXCLUDED."sub_categories",
          "item_count" = EXCLUDED."item_count",
          "is_hidden" = EXCLUDED."is_hidden",
          "display_order" = EXCLUDED."display_order",
          "updated_at" = CURRENT_TIMESTAMP`,
        [
          String(cat.id),
          String(cat.name || 'Category'),
          cat.code ? String(cat.code) : null,
          cat.description ? String(cat.description) : null,
          cat.image ? String(cat.image) : null,
          asJson(cat.subCategories, []),
          toNum(cat.itemCount, 0),
          Boolean(cat.isHidden),
          toNum(cat.displayOrder, 0),
        ],
      );
    }
    await deleteMissingByIds(client, 'categories', 'id', validCategoryIds);

    // 5. Suppliers
    const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
    const validSupplierIds = new Set<string>();
    for (const s of suppliers) {
      if (!s?.id) continue;
      validSupplierIds.add(String(s.id));
      await client.query(
        `INSERT INTO "suppliers" (
          "id", "name", "company", "contact_person", "email", "phone", "gst_number",
          "location", "address", "rating", "status", "categories_supplied",
          "products_supplied", "outstanding_balance", "total_purchases"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15)
        ON CONFLICT ("id") DO UPDATE SET
          "name" = EXCLUDED."name",
          "company" = EXCLUDED."company",
          "contact_person" = EXCLUDED."contact_person",
          "email" = EXCLUDED."email",
          "phone" = EXCLUDED."phone",
          "gst_number" = EXCLUDED."gst_number",
          "location" = EXCLUDED."location",
          "address" = EXCLUDED."address",
          "rating" = EXCLUDED."rating",
          "status" = EXCLUDED."status",
          "categories_supplied" = EXCLUDED."categories_supplied",
          "products_supplied" = EXCLUDED."products_supplied",
          "outstanding_balance" = EXCLUDED."outstanding_balance",
          "total_purchases" = EXCLUDED."total_purchases",
          "updated_at" = CURRENT_TIMESTAMP`,
        [
          String(s.id),
          String(s.name || 'Supplier'),
          s.company ? String(s.company) : null,
          s.contactPerson ? String(s.contactPerson) : null,
          s.email ? String(s.email) : null,
          s.phone ? String(s.phone) : null,
          s.gstNumber ? String(s.gstNumber) : null,
          s.location ? String(s.location) : null,
          s.address ? String(s.address) : null,
          toNum(s.rating, 4.8),
          String(s.status || 'Active'),
          asJson(s.categoriesSupplied, []),
          asJson(s.productsSupplied, []),
          toNum(s.outstandingBalance, 0),
          toNum(s.totalPurchases, 0),
        ],
      );
    }
    await deleteMissingByIds(client, 'suppliers', 'id', Array.from(validSupplierIds));

    // 6. Products
    const products = Array.isArray(state.products) ? state.products : [];
    const validProductIds = new Set<string>();
    const validCategoryIdSet = new Set(validCategoryIds);
    for (const prod of products) {
      if (!prod?.id) continue;
      validProductIds.add(String(prod.id));
      const catId = prod.categoryId && validCategoryIdSet.has(String(prod.categoryId)) ? String(prod.categoryId) : null;
      const supId = prod.supplierId && validSupplierIds.has(String(prod.supplierId)) ? String(prod.supplierId) : null;

      await client.query(
        `INSERT INTO "products" (
          "id", "name", "category", "category_id", "sub_category", "brand", "weight", "unit",
          "mrp", "original_price", "selling_price", "discount", "gst_percent", "barcode", "sku",
          "description", "freshness_grade", "origin", "freshness_status", "stock_status",
          "stock", "in_stock", "stock_quantity", "is_visible", "is_featured", "is_trending",
          "is_best_seller", "is_new_arrival", "images", "rating", "total_reviews", "review_count",
          "total_sold", "supplier_id", "video_url"
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7::jsonb,$8,
          $9,$10,$11,$12,$13,$14,$15,
          $16,$17,$18,$19,$20,
          $21,$22,$23,$24,$25,$26,
          $27,$28,$29::jsonb,$30,$31,$32,
          $33,$34,$35
        )
        ON CONFLICT ("id") DO UPDATE SET
          "name" = EXCLUDED."name",
          "category" = EXCLUDED."category",
          "category_id" = EXCLUDED."category_id",
          "sub_category" = EXCLUDED."sub_category",
          "brand" = EXCLUDED."brand",
          "weight" = EXCLUDED."weight",
          "unit" = EXCLUDED."unit",
          "mrp" = EXCLUDED."mrp",
          "original_price" = EXCLUDED."original_price",
          "selling_price" = EXCLUDED."selling_price",
          "discount" = EXCLUDED."discount",
          "gst_percent" = EXCLUDED."gst_percent",
          "barcode" = EXCLUDED."barcode",
          "sku" = EXCLUDED."sku",
          "description" = EXCLUDED."description",
          "freshness_grade" = EXCLUDED."freshness_grade",
          "origin" = EXCLUDED."origin",
          "freshness_status" = EXCLUDED."freshness_status",
          "stock_status" = EXCLUDED."stock_status",
          "stock" = EXCLUDED."stock",
          "in_stock" = EXCLUDED."in_stock",
          "stock_quantity" = EXCLUDED."stock_quantity",
          "is_visible" = EXCLUDED."is_visible",
          "is_featured" = EXCLUDED."is_featured",
          "is_trending" = EXCLUDED."is_trending",
          "is_best_seller" = EXCLUDED."is_best_seller",
          "is_new_arrival" = EXCLUDED."is_new_arrival",
          "images" = EXCLUDED."images",
          "rating" = EXCLUDED."rating",
          "total_reviews" = EXCLUDED."total_reviews",
          "review_count" = EXCLUDED."review_count",
          "total_sold" = EXCLUDED."total_sold",
          "supplier_id" = EXCLUDED."supplier_id",
          "video_url" = EXCLUDED."video_url",
          "updated_at" = CURRENT_TIMESTAMP`,
        [
          String(prod.id),
          String(prod.name || 'Product'),
          prod.category ? String(prod.category) : null,
          catId,
          prod.subCategory ? String(prod.subCategory) : null,
          prod.brand ? String(prod.brand) : null,
          prod.weight !== undefined ? asJson(prod.weight, null) : null,
          prod.unit ? String(prod.unit) : null,
          toNullableNum(prod.mrp),
          toNullableNum(prod.originalPrice),
          toNullableNum(prod.sellingPrice ?? prod.price),
          toNullableNum(prod.discount),
          toNullableNum(prod.gstPercent),
          prod.barcode ? String(prod.barcode) : null,
          prod.sku ? String(prod.sku) : null,
          prod.description ? String(prod.description) : null,
          prod.freshnessGrade ? String(prod.freshnessGrade) : null,
          prod.origin ? String(prod.origin) : null,
          prod.freshnessStatus ? String(prod.freshnessStatus) : null,
          prod.stockStatus ? String(prod.stockStatus) : null,
          toNullableNum(prod.stock),
          prod.inStock !== undefined ? Boolean(prod.inStock) : toNum(prod.stockQuantity, 0) > 0,
          Math.max(0, Math.round(toNum(prod.stockQuantity, 0))),
          prod.isVisible !== false,
          Boolean(prod.isFeatured),
          Boolean(prod.isTrending),
          Boolean(prod.isBestSeller),
          Boolean(prod.isNewArrival),
          asJson(prod.images, []),
          toNum(prod.rating, 5.0),
          Math.round(toNum(prod.totalReviews, 0)),
          prod.reviewCount !== undefined && prod.reviewCount !== null ? Math.round(toNum(prod.reviewCount, 0)) : null,
          Math.round(toNum(prod.totalSold, 0)),
          supId,
          prod.videoUrl ? String(prod.videoUrl) : null,
        ],
      );
    }
    await deleteMissingByIds(client, 'products', 'id', Array.from(validProductIds));

    // 7. Inventory batches
    const inventory = Array.isArray(state.inventory) ? state.inventory : [];
    const validInventoryIds = new Set<string>();
    for (const inv of inventory) {
      if (!inv?.id) continue;
      validInventoryIds.add(String(inv.id));
      const prodRecordId = inv.productId && validProductIds.has(String(inv.productId)) ? String(inv.productId) : null;

      await client.query(
        `INSERT INTO "inventory_batches" (
          "id", "product_id", "product_record_id", "product_name", "category", "sku",
          "batch_number", "current_stock", "available_stock", "reserved_stock",
          "min_threshold", "max_threshold", "cost_price", "expiry_date",
          "warehouse_location", "supplier_name", "status", "last_restocked", "last_updated"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
        ON CONFLICT ("id") DO UPDATE SET
          "product_id" = EXCLUDED."product_id",
          "product_record_id" = EXCLUDED."product_record_id",
          "product_name" = EXCLUDED."product_name",
          "category" = EXCLUDED."category",
          "sku" = EXCLUDED."sku",
          "batch_number" = EXCLUDED."batch_number",
          "current_stock" = EXCLUDED."current_stock",
          "available_stock" = EXCLUDED."available_stock",
          "reserved_stock" = EXCLUDED."reserved_stock",
          "min_threshold" = EXCLUDED."min_threshold",
          "max_threshold" = EXCLUDED."max_threshold",
          "cost_price" = EXCLUDED."cost_price",
          "expiry_date" = EXCLUDED."expiry_date",
          "warehouse_location" = EXCLUDED."warehouse_location",
          "supplier_name" = EXCLUDED."supplier_name",
          "status" = EXCLUDED."status",
          "last_restocked" = EXCLUDED."last_restocked",
          "last_updated" = EXCLUDED."last_updated"`,
        [
          String(inv.id),
          String(inv.productId || inv.id),
          prodRecordId,
          String(inv.productName || 'Product'),
          inv.category ? String(inv.category) : null,
          inv.sku ? String(inv.sku) : null,
          inv.batchNumber ? String(inv.batchNumber) : null,
          Math.max(0, Math.round(toNum(inv.currentStock, 0))),
          Math.max(0, Math.round(toNum(inv.availableStock, 0))),
          Math.max(0, Math.round(toNum(inv.reservedStock, 0))),
          Math.max(0, Math.round(toNum(inv.minThreshold, 10))),
          inv.maxThreshold !== undefined && inv.maxThreshold !== null ? Math.round(toNum(inv.maxThreshold, 0)) : null,
          toNullableNum(inv.costPrice),
          inv.expiryDate ? String(inv.expiryDate) : null,
          inv.warehouseLocation ? String(inv.warehouseLocation) : null,
          inv.supplierName ? String(inv.supplierName) : null,
          String(inv.status || 'In Stock'),
          toNullableDate(inv.lastRestocked),
          toIsoDate(inv.lastUpdated),
        ],
      );
    }
    await deleteMissingByIds(client, 'inventory_batches', 'id', Array.from(validInventoryIds));

    // 8. Coupons
    const coupons = Array.isArray(state.coupons) ? state.coupons : [];
    const validCouponIds: string[] = [];
    for (const coup of coupons) {
      if (!coup?.id || !coup?.code) continue;
      validCouponIds.push(String(coup.id));
      await client.query(
        `INSERT INTO "coupons" (
          "id", "code", "description", "type", "discount_type", "value", "discount_value",
          "min_order_value", "max_discount", "usage_limit", "times_used", "expiry_date",
          "valid_till", "usage_count", "is_active"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
        ON CONFLICT ("id") DO UPDATE SET
          "code" = EXCLUDED."code",
          "description" = EXCLUDED."description",
          "type" = EXCLUDED."type",
          "discount_type" = EXCLUDED."discount_type",
          "value" = EXCLUDED."value",
          "discount_value" = EXCLUDED."discount_value",
          "min_order_value" = EXCLUDED."min_order_value",
          "max_discount" = EXCLUDED."max_discount",
          "usage_limit" = EXCLUDED."usage_limit",
          "times_used" = EXCLUDED."times_used",
          "expiry_date" = EXCLUDED."expiry_date",
          "valid_till" = EXCLUDED."valid_till",
          "usage_count" = EXCLUDED."usage_count",
          "is_active" = EXCLUDED."is_active",
          "updated_at" = CURRENT_TIMESTAMP`,
        [
          String(coup.id),
          String(coup.code),
          coup.description ? String(coup.description) : null,
          String(coup.type || 'percentage'),
          coup.discountType ? String(coup.discountType) : null,
          toNum(coup.value, 0),
          toNullableNum(coup.discountValue),
          toNum(coup.minOrderValue, 0),
          toNullableNum(coup.maxDiscount),
          coup.usageLimit !== undefined && coup.usageLimit !== null ? Math.round(toNum(coup.usageLimit, 0)) : null,
          Math.round(toNum(coup.timesUsed ?? coup.usedCount, 0)),
          coup.expiryDate ? String(coup.expiryDate) : null,
          toNullableDate(coup.validTill),
          coup.usageCount !== undefined && coup.usageCount !== null ? Math.round(toNum(coup.usageCount, 0)) : null,
          coup.isActive !== false,
        ],
      );
    }
    await deleteMissingByIds(client, 'coupons', 'id', validCouponIds);

    // 9. Orders + normalized order_items, payments, deliveries, invoices
    const orders = Array.isArray(state.orders) ? state.orders : [];
    const validOrderIds: string[] = [];
    for (const o of orders) {
      if (!o?.id) continue;
      validOrderIds.push(String(o.id));
      const customerId = o.customerId && seenUserIds.has(String(o.customerId)) ? String(o.customerId) : null;
      const items = Array.isArray(o.items) ? o.items : [];
      const createdAt = toIsoDate(o.createdAt);
      const updatedAt = toIsoDate(o.updatedAt, createdAt);
      const subtotal = toNum(o.subtotal ?? o.totalAmount, 0);
      const taxAmount = toNum(o.taxAmount, Number((subtotal * 0.05).toFixed(2)));
      const deliveryFee = toNum(o.deliveryFee, 0);
      const discountAmount = toNum(o.discountAmount, 0);
      const grandTotal = toNum(o.grandTotal ?? o.totalAmount, subtotal + taxAmount + deliveryFee - discountAmount);

      await client.query(
        `INSERT INTO "orders" (
          "id", "order_number", "customer_id", "customer_name", "customer_email", "customer_phone",
          "shipping_address", "city", "pincode", "is_guest_order", "items",
          "subtotal", "total_amount", "grand_total", "tax_amount", "delivery_fee", "discount_amount",
          "delivery_status", "status", "payment_status", "payment_method",
          "tracking_number", "delivery_partner", "estimated_delivery", "assigned_staff",
          "notes", "status_history", "created_at", "updated_at"
        ) VALUES (
          $1,$2,$3,$4,$5,$6,
          $7,$8,$9,$10,$11::jsonb,
          $12,$13,$14,$15,$16,$17,
          $18,$19,$20,$21,
          $22,$23,$24,$25,
          $26,$27::jsonb,$28,$29
        )
        ON CONFLICT ("id") DO UPDATE SET
          "order_number" = EXCLUDED."order_number",
          "customer_id" = EXCLUDED."customer_id",
          "customer_name" = EXCLUDED."customer_name",
          "customer_email" = EXCLUDED."customer_email",
          "customer_phone" = EXCLUDED."customer_phone",
          "shipping_address" = EXCLUDED."shipping_address",
          "city" = EXCLUDED."city",
          "pincode" = EXCLUDED."pincode",
          "is_guest_order" = EXCLUDED."is_guest_order",
          "items" = EXCLUDED."items",
          "subtotal" = EXCLUDED."subtotal",
          "total_amount" = EXCLUDED."total_amount",
          "grand_total" = EXCLUDED."grand_total",
          "tax_amount" = EXCLUDED."tax_amount",
          "delivery_fee" = EXCLUDED."delivery_fee",
          "discount_amount" = EXCLUDED."discount_amount",
          "delivery_status" = EXCLUDED."delivery_status",
          "status" = EXCLUDED."status",
          "payment_status" = EXCLUDED."payment_status",
          "payment_method" = EXCLUDED."payment_method",
          "tracking_number" = EXCLUDED."tracking_number",
          "delivery_partner" = EXCLUDED."delivery_partner",
          "estimated_delivery" = EXCLUDED."estimated_delivery",
          "assigned_staff" = EXCLUDED."assigned_staff",
          "notes" = EXCLUDED."notes",
          "status_history" = EXCLUDED."status_history",
          "updated_at" = EXCLUDED."updated_at"`,
        [
          String(o.id),
          o.orderNumber ? String(o.orderNumber) : null,
          customerId,
          String(o.customerName || 'Valued Customer'),
          o.customerEmail ? String(o.customerEmail) : null,
          o.customerPhone ? String(o.customerPhone) : null,
          o.shippingAddress ? String(o.shippingAddress) : null,
          o.city ? String(o.city) : null,
          o.pincode ? String(o.pincode) : null,
          Boolean(o.isGuestOrder),
          asJson(items, []),
          subtotal,
          toNum(o.totalAmount, subtotal),
          grandTotal,
          taxAmount,
          deliveryFee,
          discountAmount,
          String(o.deliveryStatus || 'New'),
          o.status ? String(o.status) : null,
          String(o.paymentStatus || 'Pending'),
          String(o.paymentMethod || 'COD'),
          o.trackingNumber ? String(o.trackingNumber) : null,
          o.deliveryPartner ? String(o.deliveryPartner) : null,
          o.estimatedDelivery ? String(o.estimatedDelivery) : null,
          o.assignedStaff ? String(o.assignedStaff) : null,
          o.notes ? String(o.notes) : null,
          asJson(o.statusHistory, []),
          createdAt,
          updatedAt,
        ],
      );

      // Sync normalized order_items
      await client.query(`DELETE FROM "order_items" WHERE "order_id" = $1`, [String(o.id)]);
      for (let i = 0; i < items.length; i++) {
        const item = items[i] || {};
        const itemProdId = item.productId ? String(item.productId) : null;
        const prodRecordId = itemProdId && validProductIds.has(itemProdId) ? itemProdId : null;
        const qty = Math.max(1, Math.round(toNum(item.quantity, 1)));
        const price = toNullableNum(item.price);
        await client.query(
          `INSERT INTO "order_items" (
            "id", "order_id", "position", "product_id", "product_record_id",
            "product_name", "image", "unit", "price", "quantity", "total", "snapshot"
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)`,
          [
            `${o.id}-ITEM-${i}`,
            String(o.id),
            i,
            itemProdId,
            prodRecordId,
            item.name ? String(item.name) : null,
            item.image ? String(item.image) : null,
            item.unit ? String(item.unit) : null,
            price,
            qty,
            price !== null ? Number((price * qty).toFixed(2)) : null,
            asJson(item, {}),
          ],
        );
      }

      // Sync normalized payment
      await client.query(
        `INSERT INTO "payments" ("id", "order_id", "amount", "payment_method", "status", "created_at")
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT ("id") DO UPDATE SET
           "amount" = EXCLUDED."amount",
           "payment_method" = EXCLUDED."payment_method",
           "status" = EXCLUDED."status"`,
        [
          `PAY-${o.id}`,
          String(o.id),
          grandTotal,
          String(o.paymentMethod || 'COD'),
          String(o.paymentStatus || 'Pending'),
          createdAt,
        ],
      );

      // Sync normalized delivery
      await client.query(
        `INSERT INTO "deliveries" ("id", "order_id", "assigned_staff", "delivery_status", "shipping_address", "status_history", "updated_at")
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
         ON CONFLICT ("order_id") DO UPDATE SET
           "assigned_staff" = EXCLUDED."assigned_staff",
           "delivery_status" = EXCLUDED."delivery_status",
           "shipping_address" = EXCLUDED."shipping_address",
           "status_history" = EXCLUDED."status_history",
           "updated_at" = EXCLUDED."updated_at"`,
        [
          `DEL-${o.id}`,
          String(o.id),
          o.assignedStaff ? String(o.assignedStaff) : null,
          String(o.deliveryStatus || 'New'),
          String(o.shippingAddress || ''),
          asJson(o.statusHistory, []),
          updatedAt,
        ],
      );

      // Sync normalized invoice
      const invoiceNumber = `INV-${String(o.orderNumber || o.id).replace(/^#/, '')}`;
      await client.query(
        `INSERT INTO "invoices" (
          "id", "invoice_number", "order_id", "subtotal", "tax_amount",
          "delivery_fee", "discount_amount", "grand_total", "payment_method",
          "payment_status", "issued_at"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT ("order_id") DO UPDATE SET
          "subtotal" = EXCLUDED."subtotal",
          "tax_amount" = EXCLUDED."tax_amount",
          "delivery_fee" = EXCLUDED."delivery_fee",
          "discount_amount" = EXCLUDED."discount_amount",
          "grand_total" = EXCLUDED."grand_total",
          "payment_method" = EXCLUDED."payment_method",
          "payment_status" = EXCLUDED."payment_status"`,
        [
          `INVREC-${o.id}`,
          invoiceNumber,
          String(o.id),
          subtotal,
          taxAmount,
          deliveryFee,
          discountAmount,
          grandTotal,
          String(o.paymentMethod || 'COD'),
          String(o.paymentStatus || 'Pending'),
          createdAt,
        ],
      );
    }
    await deleteMissingByIds(client, 'orders', 'id', validOrderIds);

    // 10. Reviews (must reference an existing product)
    const reviews = Array.isArray(state.reviews) ? state.reviews : [];
    const validReviewIds: string[] = [];
    for (const r of reviews) {
      if (!r?.id || !r?.productId || !validProductIds.has(String(r.productId))) continue;
      validReviewIds.push(String(r.id));
      await client.query(
        `INSERT INTO "reviews" (
          "id", "product_id", "user_id", "product_name", "customer_name",
          "title", "rating", "comment", "status", "admin_reply", "verified_purchase", "review_date"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        ON CONFLICT ("id") DO UPDATE SET
          "product_name" = EXCLUDED."product_name",
          "customer_name" = EXCLUDED."customer_name",
          "title" = EXCLUDED."title",
          "rating" = EXCLUDED."rating",
          "comment" = EXCLUDED."comment",
          "status" = EXCLUDED."status",
          "admin_reply" = EXCLUDED."admin_reply",
          "verified_purchase" = EXCLUDED."verified_purchase",
          "review_date" = EXCLUDED."review_date"`,
        [
          String(r.id),
          String(r.productId),
          r.userId && seenUserIds.has(String(r.userId)) ? String(r.userId) : null,
          r.productName ? String(r.productName) : null,
          String(r.customerName || 'Customer'),
          r.title ? String(r.title) : null,
          Math.max(1, Math.min(5, Math.round(toNum(r.rating, 5)))),
          r.comment ? String(r.comment) : null,
          r.status ? String(r.status) : 'Pending',
          r.adminReply !== undefined ? (r.adminReply === null ? null : String(r.adminReply)) : null,
          r.verifiedPurchase !== false,
          r.date ? String(r.date) : null,
        ],
      );
    }
    await deleteMissingByIds(client, 'reviews', 'id', validReviewIds);

    // 11. Website settings (key-value JSONB)
    const settingsEntries = Object.entries(state.settings || {});
    const settingKeys: string[] = [];
    for (const [key, value] of settingsEntries) {
      settingKeys.push(key);
      await client.query(
        `INSERT INTO "website_settings" ("key", "value", "updated_at")
         VALUES ($1, $2::jsonb, CURRENT_TIMESTAMP)
         ON CONFLICT ("key") DO UPDATE SET
           "value" = EXCLUDED."value",
           "updated_at" = CURRENT_TIMESTAMP`,
        [key, asJson(value, null)],
      );
    }
    await deleteMissingByIds(client, 'website_settings', 'key', settingKeys);

    // 12. Admin history
    const adminHistory = Array.isArray(state.adminHistory) ? state.adminHistory : [];
    const seenHistoryIds = new Set<string>();
    for (const h of adminHistory) {
      if (!h?.id || seenHistoryIds.has(String(h.id))) continue;
      seenHistoryIds.add(String(h.id));
      await client.query(
        `INSERT INTO "admin_history" ("id", "actor", "action", "ip", "device", "timestamp")
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT ("id") DO NOTHING`,
        [
          String(h.id),
          String(h.user || h.actor || 'System'),
          String(h.action || ''),
          h.ip ? String(h.ip) : null,
          h.device ? String(h.device) : null,
          toIsoDate(h.timestamp),
        ],
      );
    }

    // 13. Audit logs
    const auditLogs = Array.isArray(state.auditLogs) ? state.auditLogs : [];
    const seenAuditIds = new Set<string>();
    for (const log of auditLogs) {
      if (!log?.id || seenAuditIds.has(String(log.id))) continue;
      seenAuditIds.add(String(log.id));
      await client.query(
        `INSERT INTO "audit_logs" ("id", "admin", "action", "details", "ip", "severity", "timestamp")
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT ("id") DO NOTHING`,
        [
          String(log.id),
          log.admin ? String(log.admin) : 'System',
          String(log.action || 'EVENT'),
          log.details ? String(log.details) : null,
          log.ip ? String(log.ip) : null,
          log.severity ? String(log.severity) : 'INFO',
          toIsoDate(log.timestamp),
        ],
      );
    }

    // 14. Stock movements
    const stockMovements = Array.isArray(state.stockMovements) ? state.stockMovements : [];
    const seenMovementIds = new Set<string>();
    for (const m of stockMovements) {
      if (!m?.id || seenMovementIds.has(String(m.id))) continue;
      seenMovementIds.add(String(m.id));
      const invBatchId = m.inventoryId && validInventoryIds.has(String(m.inventoryId)) ? String(m.inventoryId) : null;
      const prodRecordId = m.productId && validProductIds.has(String(m.productId)) ? String(m.productId) : null;
      await client.query(
        `INSERT INTO "stock_movements" (
          "id", "inventory_id", "inventory_batch_id", "product_id", "product_record_id",
          "product_name", "type", "quantity", "reason", "staff_name", "timestamp"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT ("id") DO NOTHING`,
        [
          String(m.id),
          String(m.inventoryId || 'INV-UNKNOWN'),
          invBatchId,
          m.productId ? String(m.productId) : null,
          prodRecordId,
          String(m.productName || 'Product'),
          String(m.type || 'Adjustment'),
          Math.round(toNum(m.quantity, 0)),
          String(m.reason || ''),
          String(m.staffName || 'System'),
          toIsoDate(m.timestamp),
        ],
      );
    }

    // 15. Read alerts
    const readAlertIds = Array.isArray(state.readAlertIds) ? Array.from(new Set(state.readAlertIds.map(String))) : [];
    for (const alertId of readAlertIds) {
      await client.query(
        `INSERT INTO "read_alerts" ("alert_id") VALUES ($1) ON CONFLICT ("alert_id") DO NOTHING`,
        [alertId],
      );
    }
    await deleteMissingByIds(client, 'read_alerts', 'alert_id', readAlertIds);

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
