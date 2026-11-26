import cors from 'cors';
import express, { type Express } from 'express';
import {
  errorHandler,
  notFoundHandler,
} from './common/middleware/error-handler.js';
import { createHealthRouter } from './modules/health/health.router.js';
import { createUsersRouter } from './modules/users/users.router.js';
import type { UsersServicePort } from './modules/users/users.service.js';
// ivy:express-imports

export interface AppDependencies {
  corsOrigin: string;
  usersService: UsersServicePort;
  // ivy:express-deps
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  app.use(
    cors({
      origin: deps.corsOrigin.split(',').map((origin) => origin.trim()),
      credentials: true,
    }),
  );
  app.use(express.json());

  app.use('/health', createHealthRouter());
  app.use('/api/users', createUsersRouter(deps.usersService));
  // ivy:express-routes

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
