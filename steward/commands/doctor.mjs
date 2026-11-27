import { execSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fail, ok, say, warn } from '../lib/ui.mjs';

function readEnvFile(root) {
  const envPath = path.join(root, '.env');
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    out[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
  }
  return out;
}

function checkTcp(host, port, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const finish = (connected) => {
      socket.destroy();
      resolve(connected);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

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
    const built = fs.existsSync(
      path.join(root, `belongings/${item}/dist/index.js`),
    );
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

  const fileEnv = readEnvFile(root);
  const dbUrl =
    process.env.DATABASE_URL ??
    fileEnv.DATABASE_URL ??
    'postgresql://ivy:ivy_password@localhost:5432/ivy_db';

  try {
    const parsed = new URL(dbUrl);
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
