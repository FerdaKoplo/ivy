import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { checkTcp, resolveDatabaseUrl } from '../lib/env.mjs';
import { ok, say, warn } from '../lib/ui.mjs';
import { runDoctor } from './doctor.mjs';

function runStep(root, command) {
  execSync(command, { cwd: root, stdio: 'inherit' });
}

export async function runSetup(root, { dryRun = false } = {}) {
  const envPath = path.join(root, '.env');
  const envExamplePath = path.join(root, '.env.example');

  if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
    if (dryRun) {
      ok('would create', '.env from .env.example');
    } else {
      fs.copyFileSync(envExamplePath, envPath);
      ok('create', '.env from .env.example');
    }
  } else if (fs.existsSync(envPath)) {
    ok('.env', 'already present');
  }

  if (dryRun) {
    ok('would run', 'pnpm build');
    ok('would check', 'Cellar PostgreSQL -> pnpm cellar:push && pnpm cellar:seed');
    console.log('');
    say('Dry run complete. No changes were applied.');
    return;
  }

  say('Building workspace belongings and compartments...');
  runStep(root, 'pnpm build');

  const parsed = new URL(resolveDatabaseUrl(root));
  const host = parsed.hostname || 'localhost';
  const port = Number(parsed.port || 5432);
  const reachable = await checkTcp(host, port);

  if (reachable) {
    say('Pushing Cellar schema and seeding default records...');
    runStep(root, 'pnpm cellar:push');
    runStep(root, 'pnpm cellar:seed');
  } else {
    warn(
      'Cellar (PostgreSQL)',
      `skipped push & seed (${host}:${port} offline — start with docker compose up -d)`,
    );
  }

  console.log('');
  await runDoctor(root);
}
