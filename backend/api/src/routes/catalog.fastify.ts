import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db, saveDatabase } from '../database/store';
import { generateId } from '../utils/id';
import { cacheService, CACHE_KEYS } from '../services/cache.service';
import { requireRoles } from '../plugins/auth.plugin';
import { hashPassword, sanitizeUser } from '../utils/security';

const productCreateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Product name is required'),
  sellingPrice: z.coerce.number().finite().nonnegative().optional(),
  price: z.coerce.number().finite().nonnegative().optional(),
  stockQuantity: z.coerce.number().finite().nonnegative().optional(),
}).passthrough();

const categoryCreateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Category name is required'),
}).passthrough();

const supplierCreateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Supplier name is required'),
}).passthrough();

const couponCreateSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(1, 'Coupon code is required'),
  value: z.coerce.number().finite().nonnegative().optional(),
}).passthrough();

export async function catalogRoutes(app: FastifyInstance) {
  // ── Products (Public read, ADMIN-only write) ───────────────────────────────
  app.get('/products', async () => {
    const cached = await cacheService.get<any[]>(CACHE_KEYS.PRODUCTS_ALL);
    if (cached) return cached;
    await cacheService.set(CACHE_KEYS.PRODUCTS_ALL, db.products, 60);
    return db.products;
  });

  app.get<{ Params: { id: string } }>('/products/:id', async (request, reply) => {
    const prod = db.products.find((p) => p.id === request.params.id);
    if (!prod) return reply.code(404).send({ message: 'Product not found' });
    return prod;
  });

  app.post('/products', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const body = productCreateSchema.parse(request.body || {}) as Record<string, any>;
    const newProduct: Record<string, any> = {
      id: body.id || generateId('PROD-FC'),
      rating: body.rating || 5.0,
      totalReviews: body.totalReviews || 0,
      totalSold: body.totalSold || 0,
      isVisible: body.isVisible ?? true,
      stockStatus: Number(body.stockQuantity) > 0 ? 'In Stock' : 'Out of Stock',
      ...body,
    };
    if (!body.id) newProduct.id = generateId('PROD-FC');
    db.products.unshift(newProduct);

    db.inventory.unshift({
      id: generateId('INV', 4),
      productId: newProduct.id,
      productName: newProduct.name,
      sku: newProduct.sku || `SKU-${newProduct.id}`,
      batchNumber: `BATCH-${new Date().toISOString().slice(0, 7)}-${Math.floor(Math.random() * 90 + 10)}`,
      currentStock: Number(newProduct.stockQuantity) || 20,
      availableStock: Number(newProduct.stockQuantity) || 20,
      reservedStock: 0,
      minThreshold: 10,
      costPrice: Math.round((newProduct.sellingPrice || 100) * 0.7),
      expiryDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      warehouseLocation: 'Cold Store Bay 1',
      supplierName: 'Coastline Fisheries Ltd',
      status: Number(newProduct.stockQuantity) < 10 ? 'Low' : 'Normal',
      lastUpdated: new Date().toISOString(),
    });

    saveDatabase();
    await cacheService.del(CACHE_KEYS.PRODUCTS_ALL, CACHE_KEYS.DASHBOARD_STATS, CACHE_KEYS.REPORTS_INVENTORY, CACHE_KEYS.INVENTORY_FRESHNESS);
    return reply.code(201).send(newProduct);
  });

  app.put<{ Params: { id: string } }>('/products/:id', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const index = db.products.findIndex((p) => p.id === request.params.id);
    if (index === -1) return reply.code(404).send({ message: 'Product not found' });

    const body = { ...((request.body || {}) as Record<string, any>) };
    delete body.id;
    db.products[index] = { ...db.products[index], ...body };

    const invIndex = db.inventory.findIndex((i) => i.productId === request.params.id);
    if (invIndex !== -1) {
      db.inventory[invIndex].productName = db.products[index].name;
      db.inventory[invIndex].currentStock = db.products[index].stockQuantity;
      db.inventory[invIndex].availableStock = db.products[index].stockQuantity;
      db.inventory[invIndex].lastUpdated = new Date().toISOString();
    }

    saveDatabase();
    await cacheService.del(CACHE_KEYS.PRODUCTS_ALL, CACHE_KEYS.DASHBOARD_STATS, CACHE_KEYS.REPORTS_INVENTORY, CACHE_KEYS.INVENTORY_FRESHNESS);
    return db.products[index];
  });

  app.delete<{ Params: { id: string } }>('/products/:id', { preHandler: requireRoles('ADMIN') }, async (request) => {
    db.products = db.products.filter((p) => p.id !== request.params.id);
    db.inventory = db.inventory.filter((i) => i.productId !== request.params.id);
    saveDatabase();
    await cacheService.del(CACHE_KEYS.PRODUCTS_ALL, CACHE_KEYS.DASHBOARD_STATS, CACHE_KEYS.REPORTS_INVENTORY, CACHE_KEYS.INVENTORY_FRESHNESS);
    return { success: true, id: request.params.id };
  });

  // ── Categories (Public read, ADMIN-only write) ─────────────────────────────
  app.get('/categories', async () => {
    const cached = await cacheService.get<any[]>(CACHE_KEYS.CATEGORIES_ALL);
    if (cached) return cached;
    await cacheService.set(CACHE_KEYS.CATEGORIES_ALL, db.categories, 120);
    return db.categories;
  });

  app.post('/categories', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const body = categoryCreateSchema.parse(request.body || {}) as Record<string, any>;
    const newCat = {
      ...body,
      id: body.id || generateId('CAT', 4),
      subCategories: body.subCategories || [],
      itemCount: body.itemCount ?? 0,
      isHidden: body.isHidden ?? false,
      displayOrder: body.displayOrder ?? db.categories.length + 1,
    };
    db.categories.push(newCat);
    saveDatabase();
    await cacheService.del(CACHE_KEYS.CATEGORIES_ALL);
    return reply.code(201).send(newCat);
  });

  app.put<{ Params: { id: string } }>('/categories/:id', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const index = db.categories.findIndex((c) => c.id === request.params.id);
    if (index === -1) return reply.code(404).send({ message: 'Category not found' });
    const updates = { ...((request.body || {}) as Record<string, any>) };
    delete updates.id;
    db.categories[index] = { ...db.categories[index], ...updates };
    saveDatabase();
    await cacheService.del(CACHE_KEYS.CATEGORIES_ALL);
    return db.categories[index];
  });

  app.delete<{ Params: { id: string } }>('/categories/:id', { preHandler: requireRoles('ADMIN') }, async (request) => {
    db.categories = db.categories.filter((c) => c.id !== request.params.id);
    saveDatabase();
    await cacheService.del(CACHE_KEYS.CATEGORIES_ALL);
    return { success: true, id: request.params.id };
  });

  // ── Customers / Users (ADMIN only) ─────────────────────────────────────────
  const listCustomers = async () => db.customers;
  const toggleBlock = async (request: any, reply: any) => {
    const cust = db.customers.find((c) => c.id === request.params.id);
    if (!cust) return reply.code(404).send({ message: 'Customer not found' });
    cust.status = cust.status === 'Blocked' ? 'Active' : 'Blocked';
    saveDatabase();
    return cust;
  };
  app.get('/customers', { preHandler: requireRoles('ADMIN') }, listCustomers);
  app.put('/customers/:id/toggle-block', { preHandler: requireRoles('ADMIN') }, toggleBlock);
  app.get('/users', { preHandler: requireRoles('ADMIN') }, listCustomers);
  app.put('/users/:id/toggle-block', { preHandler: requireRoles('ADMIN') }, toggleBlock);

  // ── Roles & Supervisors (ADMIN only) ───────────────────────────────────────
  app.get('/roles', { preHandler: requireRoles('ADMIN') }, async () => [
    { name: 'ADMIN', scope: 'Full administrative access to products, inventory, orders, supervisors, settings, and reports' },
    { name: 'SUPERVISOR', scope: 'Operational access to orders, permitted inventory, deliveries, and operational reports' },
    { name: 'CUSTOMER', scope: 'Client storefront, cart, checkout, own profile, own orders, and order tracking' },
  ]);

  app.get('/supervisors', { preHandler: requireRoles('ADMIN') }, async () =>
    (db.admins || [])
      .filter((a: any) => a.role === 'SUPERVISOR' || a.role === 'ADMIN')
      .map((a: any) => sanitizeUser(a)),
  );

  app.post('/supervisors', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const body = (request.body || {}) as Record<string, any>;
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password || password.length < 6) {
      return reply.code(400).send({ success: false, message: 'Valid email and password (min 6 chars) are required.' });
    }
    const exists =
      (db.admins || []).some((a: any) => String(a.email || '').toLowerCase() === email) ||
      (db.users || []).some((u: any) => String(u.email || '').toLowerCase() === email);
    if (exists) {
      return reply.code(409).send({ success: false, message: 'An account with this email already exists.' });
    }
    const nowIso = new Date().toISOString();
    const newSup = {
      id: generateId('SUPV-FC', 4),
      name: String(body.name || 'Supervisor').trim(),
      email,
      phone: String(body.phone || '').trim(),
      department: String(body.department || body.shift || 'Operations'),
      password: hashPassword(password),
      role: 'SUPERVISOR' as const,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.admins.push(newSup);
    saveDatabase();
    return reply.code(201).send(sanitizeUser(newSup));
  });

  app.delete<{ Params: { id: string } }>('/supervisors/:id', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const target = (db.admins || []).find((a: any) => a.id === request.params.id);
    if (!target) return reply.code(404).send({ message: 'Supervisor not found' });
    if (target.role === 'ADMIN') {
      return reply.code(403).send({ message: 'Cannot delete ADMIN accounts via supervisor endpoint.' });
    }
    db.admins = db.admins.filter((a: any) => a.id !== request.params.id);
    saveDatabase();
    return { success: true, id: request.params.id };
  });

  // ── Suppliers (ADMIN only) ─────────────────────────────────────────────────
  app.get('/suppliers', { preHandler: requireRoles('ADMIN') }, async () => db.suppliers);
  app.post('/suppliers', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const body = supplierCreateSchema.parse(request.body || {}) as Record<string, any>;
    const newSup = { ...body, id: body.id || generateId('SUP', 4), status: body.status || 'Active', rating: body.rating ?? 4.8 };
    db.suppliers.unshift(newSup);
    saveDatabase();
    return reply.code(201).send(newSup);
  });
  app.put<{ Params: { id: string } }>('/suppliers/:id', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const index = db.suppliers.findIndex((s) => s.id === request.params.id);
    if (index === -1) return reply.code(404).send({ message: 'Supplier not found' });
    const updates = { ...((request.body || {}) as Record<string, any>) };
    delete updates.id;
    db.suppliers[index] = { ...db.suppliers[index], ...updates };
    saveDatabase();
    return db.suppliers[index];
  });
  app.delete<{ Params: { id: string } }>('/suppliers/:id', { preHandler: requireRoles('ADMIN') }, async (request) => {
    db.suppliers = db.suppliers.filter((s) => s.id !== request.params.id);
    saveDatabase();
    return { success: true, id: request.params.id };
  });

  // ── Coupons (Public active read for checkout, ADMIN-only write) ────────────
  app.get('/coupons', async (request) => {
    if (request.user?.role === 'ADMIN') return db.coupons;
    return db.coupons.filter((c) => c.isActive !== false);
  });
  app.post('/coupons', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const body = couponCreateSchema.parse(request.body || {}) as Record<string, any>;
    const newCoupon = { ...body, id: body.id || generateId('COUP', 4), usedCount: body.usedCount ?? 0, isActive: body.isActive ?? true };
    db.coupons.unshift(newCoupon);
    saveDatabase();
    return reply.code(201).send(newCoupon);
  });
  app.delete<{ Params: { id: string } }>('/coupons/:id', { preHandler: requireRoles('ADMIN') }, async (request) => {
    db.coupons = db.coupons.filter((c) => c.id !== request.params.id);
    saveDatabase();
    return { success: true, id: request.params.id };
  });

  // ── Reviews (Public approved read, ADMIN-only moderation) ──────────────────
  app.get('/reviews', async (request) => {
    if (request.user?.role === 'ADMIN') return db.reviews;
    return db.reviews.filter((r) => r.status === 'Approved');
  });
  app.put<{ Params: { id: string } }>('/reviews/:id', { preHandler: requireRoles('ADMIN') }, async (request, reply) => {
    const rev = db.reviews.find((r) => r.id === request.params.id);
    if (!rev) return reply.code(404).send({ message: 'Review not found' });
    const body = (request.body || {}) as Record<string, any>;
    if (body.status) rev.status = body.status;
    if (body.adminReply !== undefined) rev.adminReply = body.adminReply;
    saveDatabase();
    return rev;
  });
  app.delete<{ Params: { id: string } }>('/reviews/:id', { preHandler: requireRoles('ADMIN') }, async (request) => {
    db.reviews = db.reviews.filter((r) => r.id !== request.params.id);
    saveDatabase();
    return { success: true, id: request.params.id };
  });

  // ── Payments (ADMIN only) ──────────────────────────────────────────────────
  app.get('/payments', { preHandler: requireRoles('ADMIN') }, async () =>
    db.orders.map((o) => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      amount: o.grandTotal || o.totalAmount || 0,
      method: o.paymentMethod,
      status: o.paymentStatus,
      createdAt: o.createdAt,
    })),
  );

  // Cart & Wishlist stubs
  app.get('/cart', async () => ({ items: [], message: 'Cart state is managed client-side and syncable via API.' }));
  app.get('/wishlist', async () => ({ items: [], message: 'Wishlist state is managed client-side and syncable via API.' }));
}
