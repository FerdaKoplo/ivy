import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'drizzle-kit';

function readRootDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const rootEnv = path.resolve(process.cwd(), '../../.env');
  if (!fs.existsSync(rootEnv)) return undefined;
  for (const line of fs.readFileSync(rootEnv, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('DATABASE_URL=')) {
      return trimmed.slice('DATABASE_URL='.length).trim();
    }
  }
  return undefined;
}

export default defineConfig({
  schema: './src/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      readRootDatabaseUrl() ??
      'postgresql://ivy:ivy_password@localhost:5432/ivy_db',
  },
});
