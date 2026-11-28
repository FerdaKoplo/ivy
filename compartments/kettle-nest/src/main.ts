import 'reflect-metadata';
import { parseBackendEnv } from '@ivy/pocket';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const env = parseBackendEnv();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  });

  app.useGlobalFilters(new ApiExceptionFilter());

  await app.listen(env.NEST_PORT);
  console.log(`kettle-nest listening on http://localhost:${env.NEST_PORT}`);
}

void bootstrap();
