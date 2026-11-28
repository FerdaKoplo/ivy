import { createDb, pingDb } from '@ivy/cellar';
import { parseBackendEnv } from '@ivy/pocket';
import pino from 'pino';
import { createApp } from './app.js';
import { UsersService } from './modules/users/users.service.js';
// ivy:express-index-imports

const env = parseBackendEnv();
const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
});
const connection = createDb(env.DATABASE_URL);
const usersService = new UsersService(connection.db);
// ivy:express-index-services

const app = createApp({
  corsOrigin: env.CORS_ORIGIN,
  usersService,
  checkReadiness: () => pingDb(connection.db),
  logLevel: env.LOG_LEVEL,
  rateLimitMax: env.RATE_LIMIT_MAX,
  // ivy:express-index-deps
});

const server = app.listen(env.EXPRESS_PORT, () => {
  logger.info(`kettle-express listening on http://localhost:${env.EXPRESS_PORT}`);
});

async function shutdown(): Promise<void> {
  server.close(async () => {
    await connection.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
