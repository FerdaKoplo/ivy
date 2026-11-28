import fs from 'node:fs';
import path from 'node:path';
import { createDb, users } from './index';

function resolveDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const rootEnv = path.resolve(process.cwd(), '../../.env');
  if (fs.existsSync(rootEnv)) {
    for (const line of fs.readFileSync(rootEnv, 'utf8').split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('DATABASE_URL=')) {
        return trimmed.slice('DATABASE_URL='.length).trim();
      }
    }
  }
  return 'postgresql://ivy:ivy_password@localhost:5432/ivy_db';
}

const DEFAULT_USERS = [
  {
    name: 'Ivy Phantena',
    email: 'ivy@teaparty.local',
    role: 'admin' as const,
  },
  {
    name: 'Ada Lovelace',
    email: 'ada@teaparty.local',
    role: 'member' as const,
  },
];

async function seed(): Promise<void> {
  const { db, close } = createDb(resolveDatabaseUrl());
  try {
    await db
      .insert(users)
      .values(DEFAULT_USERS)
      .onConflictDoNothing({ target: users.email });
    console.log('Cellar seeded cleanly.');
  } finally {
    await close();
  }
}

seed().catch((error) => {
  console.error('Cellar seed failed:', error);
  process.exit(1);
});
