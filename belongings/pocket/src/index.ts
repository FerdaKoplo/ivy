import { z } from 'zod';

export const backendEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://ivy:ivy_password@localhost:5432/ivy_db'),
  NEST_PORT: z.coerce.number().int().positive().default(3001),
  EXPRESS_PORT: z.coerce.number().int().positive().default(3002),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5173,http://localhost:5174,http://localhost:5175'),
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'])
    .default('info'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
});

export type BackendEnv = z.infer<typeof backendEnvSchema>;

/**
 * Parses and validates backend environment variables using Zod.
 */
export function parseBackendEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): BackendEnv {
  return backendEnvSchema.parse(rawEnv);
}
