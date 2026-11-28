import cors from 'cors';
import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import { errorHandler, notFoundHandler } from './common/middleware/error-handler.js';
import { createHealthRouter } from './modules/health/health.router.js';
import { createUsersRouter } from './modules/users/users.router.js';
import type { UsersServicePort } from './modules/users/users.service.js';
// ivy:express-imports

export interface AppDependencies {
  corsOrigin: string;
  usersService: UsersServicePort;
  checkReadiness?: () => Promise<boolean>;
  logLevel?: string;
  rateLimitMax?: number;
  // ivy:express-deps
}

export function createApp(deps: AppDependencies): Express {
  const app = express();
  const logger = pino({
    level: process.env.NODE_ENV === 'test' ? 'silent' : (deps.logLevel ?? 'info'),
  });

  app.use(helmet());
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url?.startsWith('/health') ?? false,
      },
    }),
  );
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: deps.rateLimitMax ?? 120,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      skip: (req) => req.path.startsWith('/health'),
    }),
  );
  app.use(
    cors({
      origin: deps.corsOrigin.split(',').map((origin) => origin.trim()),
      credentials: true,
    }),
  );
  app.use(express.json());

  app.use('/health', createHealthRouter(deps.checkReadiness));
  app.use('/api/users', createUsersRouter(deps.usersService));
  // ivy:express-routes

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
