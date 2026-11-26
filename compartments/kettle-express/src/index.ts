import { parseBackendEnv } from '@ivy/pocket';
import { createDb } from '@ivy/cellar';
import { createApp } from './app.js';
import { UsersService } from './modules/users/users.service.js';
// ivy:express-index-imports

const env = parseBackendEnv();
const connection = createDb(env.DATABASE_URL);
const usersService = new UsersService(connection.db);
// ivy:express-index-services

const app = createApp({
  corsOrigin: env.CORS_ORIGIN,
  usersService,
  // ivy:express-index-deps
});

const server = app.listen(env.EXPRESS_PORT, () => {
  console.log(`kettle-express listening on http://localhost:${env.EXPRESS_PORT}`);
});

async function shutdown(): Promise<void> {
  server.close(async () => {
    await connection.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
