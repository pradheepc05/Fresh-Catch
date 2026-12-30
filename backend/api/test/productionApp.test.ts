import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildProductionApp } from '../src/productionApp';

test('production Fastify app starts and preserves API, SPA, 404, and error behavior', async () => {
  const distRoot = await mkdtemp(path.join(os.tmpdir(), 'fresh-catch-dist-'));
  const adminRoot = path.join(distRoot, 'admin');
  const supervisorRoot = path.join(distRoot, 'supervisor');
  const clientRoot = path.join(distRoot, 'client');
  await Promise.all([mkdir(adminRoot), mkdir(supervisorRoot), mkdir(clientRoot)]);
  await Promise.all([
    writeFile(path.join(adminRoot, 'index.html'), '<!doctype html><title>Admin SPA</title>'),
    writeFile(path.join(supervisorRoot, 'index.html'), '<!doctype html><title>Supervisor SPA</title>'),
    writeFile(path.join(clientRoot, 'index.html'), '<!doctype html><title>Client SPA</title>'),
  ]);

  let app: FastifyInstance | undefined;
  try {
    app = await buildProductionApp(distRoot);
    app.get('/__test/error', async () => {
      throw new Error('intentional test failure');
    });
    await app.ready();

    const health = await app.inject({ method: 'GET', url: '/api/v1/health' });
    assert.equal(health.statusCode, 200);
    assert.equal(health.json().status, 'healthy');

    const products = await app.inject({ method: 'GET', url: '/api/v1/products' });
    assert.equal(products.statusCode, 200);
    assert.ok(Array.isArray(products.json()));

    const protectedAdminRoute = await app.inject({ method: 'GET', url: '/api/v1/database/stats' });
    assert.equal(protectedAdminRoute.statusCode, 401);

    const authRoute = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: {} });
    assert.equal(authRoute.statusCode, 400);

    const missingApi = await app.inject({ method: 'GET', url: '/api/v1/not-a-route?source=test' });
    assert.equal(missingApi.statusCode, 404);
    assert.equal(missingApi.json().message, 'Route GET:/api/v1/not-a-route not found');

    const clientRoute = await app.inject({ method: 'GET', url: '/orders/history' });
    assert.equal(clientRoute.statusCode, 200);
    assert.match(clientRoute.body, /Client SPA/);

    const adminRoute = await app.inject({ method: 'GET', url: '/admin/settings/users' });
    assert.equal(adminRoute.statusCode, 200);
    assert.match(adminRoute.body, /Admin SPA/);

    const supervisorRoute = await app.inject({ method: 'GET', url: '/supervisor/stock' });
    assert.equal(supervisorRoute.statusCode, 200);
    assert.match(supervisorRoute.body, /Supervisor SPA/);

    const failedRoute = await app.inject({ method: 'GET', url: '/__test/error' });
    assert.equal(failedRoute.statusCode, 500);
    assert.equal(failedRoute.json().message, 'Internal Server Error');
  } finally {
    await app?.close();
    await rm(distRoot, { recursive: true, force: true });
  }
});
