import 'reflect-metadata';
import { parseBackendEnv } from '@ivy/pocket';
import { NestFactory } from '@nestjs/core';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const env = parseBackendEnv();
  const logger = pino({
    level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  });

  const app = await NestFactory.create(AppModule, {
    bufferLogs: false,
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
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      skip: (req) => req.path.startsWith('/health'),
    }),
  );

  app.enableCors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  });

  app.useGlobalFilters(new ApiExceptionFilter());

  await app.listen(env.NEST_PORT);
  logger.info(`kettle-nest listening on http://localhost:${env.NEST_PORT}`);
}

void bootstrap();
