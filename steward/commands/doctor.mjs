import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { checkTcp, resolveDatabaseUrl } from '../lib/env.mjs';
import { fail, ok, say, warn } from '../lib/ui.mjs';

export async function runDoctor(root) {
  let issues = 0;

  const major = Number(process.versions.node.split('.')[0]);
  if (major >= 22) {
    ok('Node.js', `v${process.versions.node}`);
  } else {
    fail('Node.js', `v${process.versions.node} (requires >= 22)`);
    issues++;
  }

  try {
    const pnpmVer = execSync('pnpm -v', { encoding: 'utf8' }).trim();
    ok('pnpm', `v${pnpmVer}`);
  } catch {
    fail('pnpm', 'not found in PATH');
    issues++;
  }

  if (fs.existsSync(path.join(root, '.env'))) {
    ok('.env', 'present');
  } else {
    warn('.env', 'missing (copy from .env.example: cp .env.example .env)');
  }

  for (const item of ['pocket', 'ledger', 'cellar']) {
    const built = fs.existsSync(path.join(root, `belongings/${item}/dist/index.js`));
    if (built) {
      ok(`@ivy/${item}`, 'in order');
    } else {
      warn(`@ivy/${item}`, 'not built yet (run pnpm build)');
    }
  }

  if (fs.existsSync(path.join(root, 'belongings/palette/theme.css'))) {
    ok('@ivy/palette', 'in order');
  } else {
    fail('@ivy/palette', 'theme.css missing');
    issues++;
  }

  try {
    const parsed = new URL(resolveDatabaseUrl(root));
    const host = parsed.hostname || 'localhost';
    const port = Number(parsed.port || 5432);
    const reachable = await checkTcp(host, port);
    if (reachable) {
      ok('Cellar (PostgreSQL)', `reachable at ${host}:${port}`);
    } else {
      warn(
        'Cellar (PostgreSQL)',
        `not reachable at ${host}:${port} (run docker compose up -d)`,
      );
    }
  } catch {
    fail('DATABASE_URL', 'invalid connection string');
    issues++;
  }

  console.log('');
  say(
    issues === 0
      ? 'Everything is calm and ready to pour.'
      : `${issues} issue(s) need attention before pouring.`,
  );
}
