import path from 'path';
import { createLogger, createServer as createViteServer, type ViteDevServer } from 'vite';
import { buildFastifyApp } from './fastifyApp';
import { buildProductionApp } from './productionApp';
import { cacheService } from './services/cache.service';
import { env } from './config/env';

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  magenta: '\x1b[35m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function createPrefixedLogger(label: string, color: string) {
  return createLogger('info', { prefix: `${color}[${label}]${ANSI.reset}` });
}

function logApi(message: string) {
  console.log(`${ANSI.cyan}[API]${ANSI.reset} ${message}`);
}

async function startDevEnvironment() {
  const apiTarget = `http://localhost:${env.port}`;
  const app = await buildFastifyApp();

  await app.listen({ port: env.port, host: '0.0.0.0' });
  logApi(
    `Fastify V2 API listening on ${ANSI.bold}${apiTarget}${ANSI.reset} (health: ${apiTarget}/api/v1/health)`,
  );

  const apps = [
    { name: 'ADMIN', dir: 'admin', port: env.adminPort, color: ANSI.magenta },
    { name: 'SUPERVISOR', dir: 'supervisor', port: env.supervisorPort, color: ANSI.yellow },
    { name: 'CLIENT', dir: 'client', port: env.clientPort, color: ANSI.green },
  ] as const;

  const viteServers: ViteDevServer[] = [];
  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n${ANSI.bold}Shutting down Fresh Catch V2 services (${signal})...${ANSI.reset}`);

    await Promise.allSettled(viteServers.map((server) => server.close()));
    await cacheService.disconnect();
    await app.close();

    console.log(`${ANSI.green}All services stopped cleanly.${ANSI.reset}`);
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGHUP', () => void shutdown('SIGHUP'));

  try {
    for (const entry of apps) {
      const appRoot = path.resolve(process.cwd(), 'frontend', entry.dir);
      const vite = await createViteServer({
        root: appRoot,
        configFile: path.resolve(appRoot, 'vite.config.ts'),
        customLogger: createPrefixedLogger(entry.name, entry.color),
        server: {
          port: entry.port,
          strictPort: true,
          host: '0.0.0.0',
          proxy: {
            '/api': {
              target: apiTarget,
              changeOrigin: true,
            },
          },
        },
      });
      await vite.listen();
      viteServers.push(vite);
      console.log(
        `${entry.color}[${entry.name}]${ANSI.reset} Ready at ${ANSI.bold}http://localhost:${entry.port}${ANSI.reset} (proxying /api -> ${apiTarget})`,
      );
    }
  } catch (err) {
    console.error(`${ANSI.red}Failed to start one or more dev services:${ANSI.reset}`, err);
    await shutdown('STARTUP_ERROR');
    return;
  }

  console.log(`\n${ANSI.bold}Fresh Catch V2 development environment is running:${ANSI.reset}`);
  console.log(`  ${ANSI.magenta}Admin:${ANSI.reset}      http://localhost:${env.adminPort}`);
  console.log(`  ${ANSI.yellow}Supervisor:${ANSI.reset} http://localhost:${env.supervisorPort}`);
  console.log(`  ${ANSI.green}Client:${ANSI.reset}     http://localhost:${env.clientPort}`);
  console.log(`  ${ANSI.cyan}API:${ANSI.reset}        ${apiTarget} (Fastify V2)`);
  console.log(`\nPress Ctrl+C to stop all services.\n`);
}

async function startProductionServer() {
  const app = await buildProductionApp(path.join(process.cwd(), 'dist'));

  const shutdown = async () => {
    await cacheService.disconnect();
    await app.close();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());

  await app.listen({ port: env.port, host: '0.0.0.0' });
  console.log(`Fresh Catch Fastify V2 Server listening on http://0.0.0.0:${env.port}`);
}

if (env.nodeEnv !== 'production') {
  void startDevEnvironment();
} else {
  void startProductionServer();
}
