import Fastify from 'fastify';
import type { FastifyReply, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { env } from './config/env';
import {
  checkPostgresHealth,
  db,
  disconnectPostgres,
  flushDatabase,
  initDatabase,
  resetDatabase,
  saveDatabase,
} from './database/store';
import { attachUserHook, requireRoles } from './plugins/auth.plugin';
import { fastifyErrorHandler } from './plugins/errorHandler';
import { cacheService } from './services/cache.service';
import { authRoutes } from './routes/auth.fastify';
import { catalogRoutes } from './routes/catalog.fastify';
import { operationsRoutes } from './routes/operations.fastify';

type FastifyAppOptions = {
  notFoundHandler?: (request: FastifyRequest, reply: FastifyReply) => unknown;
};

export async function buildFastifyApp(options: FastifyAppOptions = {}) {
  await initDatabase();

  const app = Fastify({
    logger: env.nodeEnv === 'production' ? true : { level: 'warn' },
    bodyLimit: 10 * 1024 * 1024,
  });

  app.addHook('onClose', async () => {
    await flushDatabase();
    await disconnectPostgres();
  });

  app.setErrorHandler(fastifyErrorHandler);

  await app.register(cors, {
    origin: env.nodeEnv === 'production' ? env.corsOrigins : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  await app.register(rateLimit, {
    max: env.rateLimitMax,
    timeWindow: env.rateLimitWindow,
  });

  app.addHook('preHandler', attachUserHook);

  app.setNotFoundHandler(options.notFoundHandler ?? ((request, reply) => {
    const pathname = request.url.split('?')[0];
    return reply.code(404).send({
      success: false,
      statusCode: 404,
      error: 'Not Found',
      message: `Route ${request.method}:${pathname} not found`,
    });
  }));

  // Root & Health
  app.get('/', async () => ({
    success: true,
    message: 'FRESH CATCH API is running',
    version: '1.0.0',
  }));

  app.get('/api/health', async () => ({
    success: true,
    status: 'healthy',
    service: 'FRESH CATCH API',
  }));

  // Health & Diagnostics
  app.get('/api/v1/health', async () => {
    const pgConnected = await checkPostgresHealth();
    return {
      status: pgConnected ? 'healthy' : 'degraded',
      app: 'Fresh Catch Shared API (Fastify V2)',
      version: '2.0.0',
      framework: 'Fastify',
      database: {
        mode: 'PostgreSQL',
        connected: pgConnected,
      },
      redis: cacheService.getStatus(),
      tables: Object.keys(db),
      timestamp: new Date().toISOString(),
    };
  });

  app.get('/api/v1/database/stats', { preHandler: requireRoles('ADMIN') }, async () => ({
    success: true,
    databaseEngine: 'PostgreSQL (Fresh Catch Fastify V2)',
    status: 'ONLINE',
    redis: cacheService.getStatus(),
    counts: {
      products: db.products.length,
      categories: db.categories.length,
      inventory: db.inventory.length,
      stockMovements: (db.stockMovements || []).length,
      orders: db.orders.length,
      customers: db.customers.length,
      suppliers: db.suppliers.length,
      coupons: db.coupons.length,
      reviews: db.reviews.length,
    },
    uptimeSeconds: Math.floor(process.uptime()),
    lastSaved: new Date().toISOString(),
  }));

  app.get('/api/v1/audit-logs', { preHandler: requireRoles('ADMIN') }, async () => db.auditLogs);

  app.get('/api/v1/settings', { preHandler: requireRoles('ADMIN') }, async () => db.settings || {});

  app.put('/api/v1/settings', { preHandler: requireRoles('ADMIN') }, async (request) => {
    const body = (request.body || {}) as Record<string, any>;
    db.settings = { ...(db.settings || {}), ...body };
    saveDatabase();
    return { success: true, settings: db.settings };
  });

  app.post(
    '/api/v1/system/reset',
    { preHandler: requireRoles('ADMIN') },
    async () => {
      await resetDatabase();
      await cacheService.invalidateByPrefix('fc:');
      return {
        success: true,
        message: 'Platform database restored to original default state successfully!',
      };
    },
  );

  // Register Domain Plugins
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(catalogRoutes, { prefix: '/api/v1' });
  await app.register(operationsRoutes, { prefix: '/api/v1' });

  return app;
}
