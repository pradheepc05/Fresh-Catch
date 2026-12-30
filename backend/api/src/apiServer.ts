import { buildFastifyApp } from './fastifyApp';
import { cacheService } from './services/cache.service';
import { env } from './config/env';

const port = env.port;

async function startApiServer() {
  const app = await buildFastifyApp();

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    app.log.info({ signal }, 'Shutting down Fresh Catch API');
    await cacheService.disconnect();
    await app.close();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ port, host: '0.0.0.0' });
    app.log.info(`Fresh Catch API listening on http://0.0.0.0:${port}`);
  } catch (error) {
    app.log.error(error, 'Failed to start Fresh Catch API');
    await shutdown('STARTUP_ERROR');
    process.exitCode = 1;
  }
}

void startApiServer();
