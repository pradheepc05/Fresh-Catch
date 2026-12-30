import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db, saveDatabase } from '../database/store';
import { generateId } from '../utils/id';
import { evaluateBatchFreshness, deriveInventoryStatus } from '../utils/freshness';
import { cacheService, CACHE_KEYS } from '../services/cache.service';
import { isOrderOwner, requireAuth, requireRoles } from '../plugins/auth.plugin';

const restockSchema = z.object({
  productId: z.string().min(1),
  addQty: z.coerce.number().positive(),
  supplierName: z.string().optional(),
  expiryDate: z.string().optional(),
});

const orderItemSchema = z.object({
  productId: z.string().optional(),
  name: z.string().optional(),
  quantity: z.coerce.number().finite().positive(),
  price: z.coerce.number().finite().nonnegative().optional(),
}).passthrough();

const createOrderSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerEmail: z.string().email().optional().or(z.literal('')),
  shippingAddress: z.string().optional(),
  items: z.array(orderItemSchema).default([]),
  totalAmount: z.coerce.number().finite().nonnegative().optional(),
  taxAmount: z.coerce.number().finite().nonnegative().optional(),
  deliveryFee: z.coerce.number().finite().nonnegative().optional(),
  discountAmount: z.coerce.number().finite().nonnegative().optional(),
  grandTotal: z.coerce.number().finite().nonnegative().optional(),
  paymentMethod: z.string().optional(),
  deliveryStatus: z.string().optional(),
  assignedStaff: z.string().optional(),
  notes: z.string().optional(),
}).passthrough();

function buildLiveAlerts() {
  const readSet = new Set(db.readAlertIds || []);
  const alerts: any[] = [];

  for (const item of db.inventory) {
    const info = evaluateBatchFreshness(item);
    if (info.freshnessLevel === 'Expired') {
      const id = `ALERT-EXP-${item.id}`;
      alerts.push({
        id,
        category: 'Expiry',
        severity: 'CRITICAL',
        title: `Expired Batch: ${item.productName}`,
        message: `Batch ${info.batchNumber} expired (${Math.abs(info.hoursRemaining)}h ago) in ${info.warehouseLocation}. Remove from active sale immediately.`,
        entityId: item.id,
        timestamp: item.expiryDate || new Date().toISOString(),
        read: readSet.has(id),
      });
    } else if (info.freshnessLevel === 'Critical' || info.freshnessLevel === 'Expiring Soon') {
      const id = `ALERT-EXPSOON-${item.id}`;
      alerts.push({
        id,
        category: 'Expiry',
        severity: info.freshnessLevel === 'Critical' ? 'CRITICAL' : 'WARNING',
        title: `Freshness Alert: ${item.productName}`,
        message: `Batch ${info.batchNumber} expires in ${info.hoursRemaining}h (${info.temperatureBand}). Prioritize dispatch.`,
        entityId: item.id,
        timestamp: item.lastUpdated || new Date().toISOString(),
        read: readSet.has(id),
      });
    }

    if (info.stockHealth !== 'Normal') {
      const id = `ALERT-STOCK-${item.id}`;
      alerts.push({
        id,
        category: 'LowStock',
        severity: info.stockHealth === 'Low' ? 'WARNING' : 'CRITICAL',
        title: `${info.stockHealth} Stock: ${item.productName}`,
        message: `Only ${info.availableStock} units available (threshold: ${info.minThreshold}). Reorder recommended.`,
        entityId: item.productId,
        timestamp: item.lastUpdated || new Date().toISOString(),
        read: readSet.has(id),
      });
    }
  }

  for (const order of db.orders.filter((o) => ['New', 'Confirmed', 'Preparing'].includes(o.deliveryStatus)).slice(0, 5)) {
    const id = `ALERT-ORD-${order.id}`;
    alerts.push({
      id,
      category: 'Order',
      severity: 'INFO',
      title: `Pending Order ${order.orderNumber}`,
      message: `${order.customerName} — ₹${Number(order.grandTotal || order.totalAmount || 0).toLocaleString()} (${order.deliveryStatus})`,
      entityId: order.id,
      timestamp: order.createdAt || new Date().toISOString(),
      read: readSet.has(id),
    });
  }

  return alerts;
}

function computeDashboardStats() {
  const totalRevenue = db.orders.reduce((sum, o) => sum + Number(o.grandTotal || o.totalAmount || 0), 0);
  const totalOrders = db.orders.length;
  const deliveredOrders = db.orders.filter((o) => o.deliveryStatus === 'Delivered').length;
  const pendingOrders = db.orders.filter((o) =>
    ['New', 'Confirmed', 'Preparing', 'Packed', 'Ready to Ship', 'Shipped'].includes(o.deliveryStatus),
  ).length;
  const cancelledOrders = db.orders.filter((o) => o.deliveryStatus === 'Cancelled').length;
  const freshnessList = db.inventory.map(evaluateBatchFreshness);
  const inventoryValue = db.inventory.reduce((s, item) => s + Number(item.currentStock || 0) * Number(item.costPrice || 0), 0);

  const paymentMap = new Map<string, { method: string; count: number; amount: number }>();
  const categoryMap = new Map<string, number>();
  for (const order of db.orders) {
    const method = order.paymentMethod || 'Other';
    const curr = paymentMap.get(method) || { method, count: 0, amount: 0 };
    curr.count += 1;
    curr.amount += Number(order.grandTotal || order.totalAmount || 0);
    paymentMap.set(method, curr);

    if (Array.isArray(order.items)) {
      for (const item of order.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        const cat = prod?.category || 'Seafood';
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + Number(item.price || 0) * Number(item.quantity || 1));
      }
    }
  }

  return {
    totalRevenue,
    totalOrders,
    deliveredOrders,
    pendingOrders,
    cancelledOrders,
    averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
    totalCustomers: db.customers.length,
    lowStockCount: freshnessList.filter((b) => b.stockHealth !== 'Normal').length,
    expiredBatchesCount: freshnessList.filter((b) => b.freshnessLevel === 'Expired').length,
    expiringSoonCount: freshnessList.filter((b) => b.freshnessLevel === 'Expiring Soon' || b.freshnessLevel === 'Critical').length,
    inventoryValue,
    totalProducts: db.products.length,
    paymentBreakdown: Array.from(paymentMap.values()),
    categoryRevenue: Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })),
    topProducts: [...db.products]
      .sort((a, b) => Number(b.totalSold || 0) - Number(a.totalSold || 0))
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        totalSold: p.totalSold || 0,
        stockQuantity: p.stockQuantity || 0,
        sellingPrice: p.sellingPrice || 0,
      })),
    recentOrders: db.orders.slice(0, 5),
  };
}

async function invalidateAnalyticsCaches() {
  await cacheService.del(
    CACHE_KEYS.PRODUCTS_ALL,
    CACHE_KEYS.DASHBOARD_STATS,
    CACHE_KEYS.REPORTS_SALES,
    CACHE_KEYS.REPORTS_INVENTORY,
    CACHE_KEYS.INVENTORY_FRESHNESS,
  );
}

export async function operationsRoutes(app: FastifyInstance) {
  // Inventory (ADMIN & SUPERVISOR only)
  app.get('/inventory', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () =>
    db.inventory.map((item) => ({
      ...item,
      status: deriveInventoryStatus(item),
      freshness: evaluateBatchFreshness(item),
    })),
  );

  app.get('/inventory/movements', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => db.stockMovements || []);

  app.get('/inventory/freshness', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => {
    const cached = await cacheService.get<any>(CACHE_KEYS.INVENTORY_FRESHNESS);
    if (cached) return cached;
    const batches = db.inventory.map(evaluateBatchFreshness);
    const result = {
      summary: {
        totalBatches: batches.length,
        fresh: batches.filter((b) => b.freshnessLevel === 'Fresh').length,
        expiringSoon: batches.filter((b) => b.freshnessLevel === 'Expiring Soon').length,
        critical: batches.filter((b) => b.freshnessLevel === 'Critical').length,
        expired: batches.filter((b) => b.freshnessLevel === 'Expired').length,
        lowStock: batches.filter((b) => b.stockHealth === 'Low').length,
        outOfStock: batches.filter((b) => b.stockHealth === 'Out of Stock').length,
      },
      batches,
    };
    await cacheService.set(CACHE_KEYS.INVENTORY_FRESHNESS, result, 30);
    return result;
  });

  app.put<{ Params: { id: string } }>('/inventory/:id', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async (request, reply) => {
    const index = db.inventory.findIndex((i) => i.id === request.params.id);
    if (index === -1) return reply.code(404).send({ message: 'Inventory item not found' });

    const previous = db.inventory[index];
    const prevAvailable = Number(previous.availableStock ?? 0);
    const { reason, ...updates } = (request.body || {}) as Record<string, any>;
    const updated = { ...previous, ...updates, lastUpdated: new Date().toISOString() };
    const nextAvailable = Number(updated.availableStock ?? prevAvailable);
    const delta = nextAvailable - prevAvailable;

    if (updates.currentStock === undefined && delta !== 0) {
      updated.currentStock = Math.max(0, Number(previous.currentStock ?? 0) + delta);
    }
    updated.status = deriveInventoryStatus(updated);
    db.inventory[index] = updated;

    const prod = db.products.find((p) => p.id === updated.productId);
    if (prod) {
      prod.stockQuantity = updated.availableStock;
      prod.stockStatus =
        updated.availableStock <= 0
          ? 'Out of Stock'
          : updated.availableStock <= (updated.minThreshold || 10)
            ? 'Low Stock'
            : 'In Stock';
    }

    if (delta !== 0) {
      if (!Array.isArray(db.stockMovements)) db.stockMovements = [];
      db.stockMovements.unshift({
        id: `MOV-${Date.now()}`,
        inventoryId: updated.id,
        productName: updated.productName,
        type: delta > 0 ? 'Stock In' : 'Stock Out',
        quantity: delta,
        reason: reason || 'Manual stock adjustment',
        timestamp: new Date().toISOString(),
        staffName: request.user ? `${request.user.name} (${request.user.role})` : 'Admin User',
      });
    }

    saveDatabase();
    await invalidateAnalyticsCaches();
    return { ...updated, freshness: evaluateBatchFreshness(updated) };
  });

  app.post('/inventory/restock', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async (request) => {
    const { productId, addQty, supplierName, expiryDate } = restockSchema.parse(request.body);
    const prod = db.products.find((p) => p.id === productId);
    if (prod) {
      prod.stockQuantity = (prod.stockQuantity || 0) + addQty;
      prod.stockStatus = prod.stockQuantity > 10 ? 'In Stock' : 'Low Stock';
    }
    const inv = db.inventory.find((i) => i.productId === productId);
    if (inv) {
      inv.currentStock = Number(inv.currentStock || 0) + addQty;
      inv.availableStock = Number(inv.availableStock || 0) + addQty;
      if (supplierName) inv.supplierName = supplierName;
      if (expiryDate) inv.expiryDate = expiryDate;
      inv.status = deriveInventoryStatus(inv);
      inv.lastUpdated = new Date().toISOString();
      if (!Array.isArray(db.stockMovements)) db.stockMovements = [];
      db.stockMovements.unshift({
        id: `MOV-${Date.now()}`,
        inventoryId: inv.id,
        productName: inv.productName,
        type: 'Stock In',
        quantity: addQty,
        reason: `Restock PO received${supplierName ? ` from ${supplierName}` : ''}`,
        timestamp: new Date().toISOString(),
        staffName: request.user ? `${request.user.name} (${request.user.role})` : 'Inventory Manager',
      });
    }
    saveDatabase();
    await invalidateAnalyticsCaches();
    return { success: true, productId, newStock: prod?.stockQuantity };
  });

  // Orders (RBAC + Customer Ownership Validation)
  app.get('/orders', { preHandler: requireAuth }, async (request) => {
    if (request.user!.role === 'ADMIN' || request.user!.role === 'SUPERVISOR') {
      return db.orders;
    }
    // CUSTOMER: return ONLY their own orders
    return db.orders.filter((o) => isOrderOwner(o, request.user!));
  });

  app.get<{ Params: { id: string } }>('/orders/:id', { preHandler: requireAuth }, async (request, reply) => {
    const order = db.orders.find((o) => o.id === request.params.id);
    if (!order) return reply.code(404).send({ message: 'Order not found' });
    if (request.user!.role === 'CUSTOMER' && !isOrderOwner(order, request.user!)) {
      return reply.code(403).send({
        success: false,
        statusCode: 403,
        error: 'Forbidden',
        message: 'You do not have permission to view this order.',
      });
    }
    return order;
  });

  app.get<{ Params: { id: string } }>('/orders/:id/invoice', { preHandler: requireAuth }, async (request, reply) => {
    const order = db.orders.find((o) => o.id === request.params.id);
    if (!order) return reply.code(404).send({ message: 'Order not found' });
    if (request.user!.role === 'CUSTOMER' && !isOrderOwner(order, request.user!)) {
      return reply.code(403).send({
        success: false,
        statusCode: 403,
        error: 'Forbidden',
        message: 'You do not have permission to view this invoice.',
      });
    }

    const items = Array.isArray(order.items) ? order.items : [];
    const subtotal = Number(order.totalAmount ?? items.reduce((s: number, i: any) => s + Number(i.price) * Number(i.quantity), 0));
    const taxAmount = Number(order.taxAmount ?? Number((subtotal * 0.05).toFixed(2)));
    const deliveryFee = Number(order.deliveryFee ?? 0);
    const discountAmount = Number(order.discountAmount ?? 0);
    const grandTotal = Number(order.grandTotal ?? subtotal + taxAmount + deliveryFee - discountAmount);

    return {
      invoiceNumber: `INV-${String(order.orderNumber || order.id).replace(/^#/, '')}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      issuedAt: order.createdAt || new Date().toISOString(),
      merchant: {
        name: 'Fresh Catch Hub',
        gstNumber: '27AAACF7777S1Z3',
        address: 'Cold Store Pier 12, Sassoon Dock, Mumbai',
        supportPhone: '1800-777-8888',
      },
      customer: {
        name: order.customerName,
        phone: order.customerPhone,
        email: order.customerEmail,
        address: order.shippingAddress,
      },
      items: items.map((item: any) => ({
        name: item.name,
        unit: item.unit,
        quantity: Number(item.quantity),
        unitPrice: Number(item.price),
        lineTotal: Number((Number(item.price) * Number(item.quantity)).toFixed(2)),
      })),
      subtotal,
      taxAmount,
      deliveryFee,
      discountAmount,
      grandTotal,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      deliveryStatus: order.deliveryStatus,
      storageNote: 'Keep chilled at 0-4°C immediately upon delivery. Consume within 24 hours for peak freshness.',
    };
  });

  app.get<{ Params: { id: string } }>('/orders/:id/tracking', { preHandler: requireAuth }, async (request, reply) => {
    const order = db.orders.find((o) => o.id === request.params.id);
    if (!order) return reply.code(404).send({ message: 'Order not found' });
    if (request.user!.role === 'CUSTOMER' && !isOrderOwner(order, request.user!)) {
      return reply.code(403).send({
        success: false,
        statusCode: 403,
        error: 'Forbidden',
        message: 'You do not have permission to track this order.',
      });
    }

    const history =
      Array.isArray(order.statusHistory) && order.statusHistory.length > 0
        ? order.statusHistory
        : [{ status: order.deliveryStatus, timestamp: order.updatedAt || order.createdAt, staff: order.assignedStaff || 'Dispatch Team', note: `Order is currently ${order.deliveryStatus}` }];

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      deliveryStatus: order.deliveryStatus,
      assignedStaff: order.assignedStaff || 'Unassigned',
      shippingAddress: order.shippingAddress,
      statusHistory: history,
      estimatedColdChainTemp: '0-4°C Chilled Pack',
    };
  });

  // POST /orders supports both authenticated CUSTOMER and unauthenticated Guest Checkout
  app.post('/orders', async (request, reply) => {
    const body = createOrderSchema.parse(request.body || {}) as Record<string, any>;
    const nowIso = new Date().toISOString();
    const initialStatus = body.deliveryStatus || 'Confirmed';
    const isAuthenticatedCustomer = request.user?.role === 'CUSTOMER';
    const newOrder = {
      ...body,
      id: `ORD-FC-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `#FC-${Math.floor(10000 + Math.random() * 90000)}`,
      customerId: isAuthenticatedCustomer ? request.user!.id : null,
      isGuestOrder: !request.user,
      customerName: body.customerName || request.user?.name || 'Valued Customer',
      customerPhone: body.customerPhone || request.user?.phone || '+91 98765 43210',
      customerEmail: (isAuthenticatedCustomer ? request.user!.email : body.customerEmail) || 'guest@freshcatch.com',
      shippingAddress: body.shippingAddress || 'Door 14, Beach Road, Chennai',
      items: body.items || [],
      totalAmount: body.totalAmount || 0,
      taxAmount: body.taxAmount ?? Number(((body.totalAmount || 0) * 0.05).toFixed(2)),
      deliveryFee: body.deliveryFee || 0,
      discountAmount: body.discountAmount || 0,
      grandTotal: body.grandTotal || body.totalAmount || 0,
      paymentMethod: body.paymentMethod || 'Razorpay',
      paymentStatus: body.paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      deliveryStatus: initialStatus,
      assignedStaff: body.assignedStaff || 'Arun (Harbour Rider)',
      notes: body.notes || 'Handle with fresh ice pack',
      createdAt: nowIso,
      updatedAt: nowIso,
      statusHistory: [{ status: initialStatus, timestamp: nowIso, staff: 'System', note: 'Order received and confirmed' }],
    };

    db.orders.unshift(newOrder);

    if (Array.isArray(newOrder.items)) {
      if (!Array.isArray(db.stockMovements)) db.stockMovements = [];
      for (const item of newOrder.items) {
        const qty = Number(item.quantity || 1);
        const p = db.products.find((prod) => prod.id === item.productId);
        if (p) {
          p.stockQuantity = Math.max(0, Number(p.stockQuantity || 0) - qty);
          p.totalSold = Number(p.totalSold || 0) + qty;
          p.stockStatus = p.stockQuantity <= 0 ? 'Out of Stock' : p.stockQuantity <= 10 ? 'Low Stock' : 'In Stock';
        }
        const inv = db.inventory.find((i) => i.productId === item.productId);
        if (inv) {
          inv.availableStock = Math.max(0, Number(inv.availableStock || 0) - qty);
          inv.currentStock = Math.max(0, Number(inv.currentStock || 0) - qty);
          inv.status = deriveInventoryStatus(inv);
          inv.lastUpdated = nowIso;
          db.stockMovements.unshift({
            id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            inventoryId: inv.id,
            productName: inv.productName,
            type: 'Order Reservation',
            quantity: -qty,
            reason: `Reserved for Order ${newOrder.orderNumber}`,
            timestamp: nowIso,
            staffName: 'System Automation',
          });
        }
      }
    }

    const cust = db.customers.find((c) => c.email === newOrder.customerEmail || c.phone === newOrder.customerPhone);
    if (cust) {
      cust.totalOrders = (cust.totalOrders || 0) + 1;
      cust.totalSpent = (cust.totalSpent || 0) + newOrder.grandTotal;
      cust.lastOrderDate = nowIso;
    } else {
      db.customers.unshift({
        id: generateId('CUST', 4),
        name: newOrder.customerName,
        email: newOrder.customerEmail,
        phone: newOrder.customerPhone,
        city: 'Chennai',
        totalOrders: 1,
        totalSpent: newOrder.grandTotal,
        status: 'Active',
        joinDate: nowIso,
      });
    }

    saveDatabase();
    await invalidateAnalyticsCaches();
    return reply.code(201).send({ success: true, order: newOrder });
  });

  app.put<{ Params: { id: string } }>('/orders/:id/status', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async (request, reply) => {
    const order = db.orders.find((o) => o.id === request.params.id);
    if (!order) return reply.code(404).send({ message: 'Order not found' });

    const body = (request.body || {}) as Record<string, any>;
    const prevStatus = order.deliveryStatus;
    const nextStatus = body.deliveryStatus || prevStatus;
    const nowIso = new Date().toISOString();

    order.deliveryStatus = nextStatus;
    if (body.assignedStaff) order.assignedStaff = body.assignedStaff;
    order.updatedAt = nowIso;
    if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
    order.statusHistory.push({
      status: nextStatus,
      timestamp: nowIso,
      staff: request.user ? `${request.user.name} (${request.user.role})` : body.assignedStaff || 'Dispatch Team',
      note: body.note || `Status updated from ${prevStatus} to ${nextStatus}`,
    });

    if (nextStatus === 'Cancelled' && prevStatus !== 'Cancelled' && Array.isArray(order.items)) {
      if (!Array.isArray(db.stockMovements)) db.stockMovements = [];
      for (const item of order.items) {
        const qty = Number(item.quantity || 1);
        const p = db.products.find((prod) => prod.id === item.productId);
        if (p) {
          p.stockQuantity = Number(p.stockQuantity || 0) + qty;
          p.stockStatus = p.stockQuantity > 10 ? 'In Stock' : 'Low Stock';
        }
        const inv = db.inventory.find((i) => i.productId === item.productId);
        if (inv) {
          inv.availableStock = Number(inv.availableStock || 0) + qty;
          inv.currentStock = Number(inv.currentStock || 0) + qty;
          inv.status = deriveInventoryStatus(inv);
          inv.lastUpdated = nowIso;
          db.stockMovements.unshift({
            id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            inventoryId: inv.id,
            productName: inv.productName,
            type: 'Damage Return',
            quantity: qty,
            reason: `Stock restored from cancelled order ${order.orderNumber}`,
            timestamp: nowIso,
            staffName: request.user ? `${request.user.name} (${request.user.role})` : 'System Automation',
          });
        }
      }
    }

    db.auditLogs.unshift({
      id: `LOG-${Date.now()}`,
      timestamp: nowIso,
      admin: request.user ? `${request.user.name} (${request.user.role})` : 'Operations Staff',
      action: 'ORDER_STATUS_UPDATED',
      details: `Order ${order.orderNumber}: ${prevStatus} -> ${nextStatus}`,
      ip: request.ip || '127.0.0.1',
      severity: 'INFO',
    });

    saveDatabase();
    await invalidateAnalyticsCaches();
    return order;
  });

  // Deliveries (ADMIN & SUPERVISOR only)
  app.get('/deliveries', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () =>
    db.orders.map((o) => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      shippingAddress: o.shippingAddress,
      deliveryStatus: o.deliveryStatus,
      assignedStaff: o.assignedStaff || 'Unassigned',
      statusHistory: o.statusHistory || [],
      updatedAt: o.updatedAt || o.createdAt,
    })),
  );

  app.put<{ Params: { id: string } }>('/deliveries/:id/status', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async (request, reply) => {
    const order = db.orders.find((o) => o.id === request.params.id);
    if (!order) return reply.code(404).send({ message: 'Order not found' });
    const body = (request.body || {}) as Record<string, any>;
    const prevStatus = order.deliveryStatus;
    const nowIso = new Date().toISOString();
    if (body.deliveryStatus) order.deliveryStatus = body.deliveryStatus;
    if (body.assignedStaff) order.assignedStaff = body.assignedStaff;
    order.updatedAt = nowIso;
    if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
    order.statusHistory.push({
      status: order.deliveryStatus,
      timestamp: nowIso,
      staff: request.user ? `${request.user.name} (${request.user.role})` : order.assignedStaff || 'Harbour Rider',
      note: body.note || `Delivery updated from ${prevStatus} to ${order.deliveryStatus}`,
    });
    saveDatabase();
    await invalidateAnalyticsCaches();
    return order;
  });

  // Notifications & Alerts (ADMIN & SUPERVISOR only)
  app.get('/notifications', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => buildLiveAlerts());
  app.get('/notifications/alerts', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => {
    const alerts = buildLiveAlerts();
    return {
      total: alerts.length,
      unread: alerts.filter((a) => !a.read).length,
      critical: alerts.filter((a) => a.severity === 'CRITICAL').length,
      lowStock: alerts.filter((a) => a.category === 'LowStock').length,
      expiry: alerts.filter((a) => a.category === 'Expiry').length,
      alerts,
    };
  });
  app.post('/notifications/read', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async (request) => {
    const body = (request.body || {}) as Record<string, any>;
    if (!Array.isArray(db.readAlertIds)) db.readAlertIds = [];
    if (body.markAll) {
      db.readAlertIds = Array.from(new Set([...db.readAlertIds, ...buildLiveAlerts().map((a) => a.id)]));
    } else if (body.alertId && !db.readAlertIds.includes(body.alertId)) {
      db.readAlertIds.push(body.alertId);
    }
    saveDatabase();
    return { success: true, readCount: db.readAlertIds.length };
  });

  // Dashboard Stats & Reports (Redis-cached)
  const getStatsHandler = async () => {
    const cached = await cacheService.get<any>(CACHE_KEYS.DASHBOARD_STATS);
    if (cached) return cached;
    const stats = computeDashboardStats();
    await cacheService.set(CACHE_KEYS.DASHBOARD_STATS, stats, 30);
    return stats;
  };
  app.get('/dashboard/stats', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, getStatsHandler);
  app.get('/reports/stats', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, getStatsHandler);

  // Financial sales report: ADMIN only
  app.get('/reports/sales', { preHandler: requireRoles('ADMIN') }, async () => {
    const cached = await cacheService.get<any>(CACHE_KEYS.REPORTS_SALES);
    if (cached) return cached;

    const byDate = new Map<string, { date: string; revenue: number; orders: number; deliveryFees: number; profit: number }>();
    for (const order of db.orders) {
      const dateKey = (order.createdAt ? new Date(order.createdAt) : new Date()).toISOString().split('T')[0];
      const rev = Number(order.grandTotal || order.totalAmount || 0);
      const fee = Number(order.deliveryFee || 0);
      const curr = byDate.get(dateKey) || { date: dateKey, revenue: 0, orders: 0, deliveryFees: 0, profit: 0 };
      curr.revenue += rev;
      curr.orders += 1;
      curr.deliveryFees += fee;
      curr.profit += Math.round(rev * 0.32);
      byDate.set(dateKey, curr);
    }
    const rows = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
    const totals = rows.reduce(
      (acc, r) => ({
        revenue: acc.revenue + r.revenue,
        orders: acc.orders + r.orders,
        deliveryFees: acc.deliveryFees + r.deliveryFees,
        profit: acc.profit + r.profit,
      }),
      { revenue: 0, orders: 0, deliveryFees: 0, profit: 0 },
    );
    const result = { totals, rows };
    await cacheService.set(CACHE_KEYS.REPORTS_SALES, result, 45);
    return result;
  });

  // Operational inventory report: ADMIN & SUPERVISOR
  app.get('/reports/inventory', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => {
    const cached = await cacheService.get<any>(CACHE_KEYS.REPORTS_INVENTORY);
    if (cached) return cached;

    const batches = db.inventory.map((item) => {
      const freshness = evaluateBatchFreshness(item);
      return {
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        batchNumber: item.batchNumber,
        currentStock: item.currentStock,
        availableStock: item.availableStock,
        costPrice: item.costPrice,
        valuation: Number(item.currentStock || 0) * Number(item.costPrice || 0),
        expiryDate: item.expiryDate,
        warehouseLocation: item.warehouseLocation,
        freshnessLevel: freshness.freshnessLevel,
        stockHealth: freshness.stockHealth,
        hoursRemaining: freshness.hoursRemaining,
      };
    });
    const result = {
      totalValuation: batches.reduce((s, b) => s + b.valuation, 0),
      totalBatches: batches.length,
      lowStockBatches: batches.filter((b) => b.stockHealth !== 'Normal').length,
      expiringBatches: batches.filter((b) => b.freshnessLevel !== 'Fresh').length,
      movementsCount: (db.stockMovements || []).length,
      batches,
    };
    await cacheService.set(CACHE_KEYS.REPORTS_INVENTORY, result, 45);
    return result;
  });
}
