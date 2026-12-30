import fs from 'fs';
import path from 'path';
import fastifyStatic from '@fastify/static';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { buildFastifyApp } from './fastifyApp';

export async function buildProductionApp(distRoot = path.resolve(process.cwd(), 'dist')) {
  const adminDist = path.join(distRoot, 'admin');
  const supervisorDist = path.join(distRoot, 'supervisor');
  const clientDist = path.join(distRoot, 'client');
  const defaultDist = fs.existsSync(clientDist) ? clientDist : adminDist;

  const app = await buildFastifyApp({
    notFoundHandler: (request: FastifyRequest, reply: FastifyReply) => {
      if (request.url.startsWith('/api/')) {
        return reply.code(404).send({
          success: false,
          statusCode: 404,
          error: 'Not Found',
          message: `Route ${request.method}:${request.url.split('?')[0]} not found`,
        });
      }
      if (request.url.startsWith('/admin') && fs.existsSync(path.join(adminDist, 'index.html'))) {
        return reply.type('text/html').send(fs.readFileSync(path.join(adminDist, 'index.html')));
      }
      if (request.url.startsWith('/supervisor') && fs.existsSync(path.join(supervisorDist, 'index.html'))) {
        return reply.type('text/html').send(fs.readFileSync(path.join(supervisorDist, 'index.html')));
      }
      if (fs.existsSync(path.join(defaultDist, 'index.html'))) {
        return reply.type('text/html').send(fs.readFileSync(path.join(defaultDist, 'index.html')));
      }
      return reply.code(404).send({ success: false, message: 'Not Found' });
    },
  });

  if (fs.existsSync(adminDist)) {
    await app.register(fastifyStatic, { root: adminDist, prefix: '/admin/', decorateReply: false });
  }
  if (fs.existsSync(supervisorDist)) {
    await app.register(fastifyStatic, { root: supervisorDist, prefix: '/supervisor/', decorateReply: false });
  }
  if (fs.existsSync(defaultDist)) {
    await app.register(fastifyStatic, { root: defaultDist, prefix: '/' });
  }

  return app;
}
