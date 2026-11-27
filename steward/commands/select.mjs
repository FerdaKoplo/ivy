import fs from 'node:fs';
import path from 'node:path';
import { fail, ok, say, warn } from '../lib/ui.mjs';

const VALID_PARLORS = ['react', 'vue', 'svelte'];
const VALID_KETTLES = ['nest', 'express'];

export function runSelect(root, parlor, kettle, { dryRun = false } = {}) {
  if (!VALID_PARLORS.includes(parlor) || !VALID_KETTLES.includes(kettle)) {
    fail(
      'Invalid selection',
      `Usage: pnpm ivy select <${VALID_PARLORS.join('|')}> <${VALID_KETTLES.join('|')}> [--dry-run]`,
    );
    process.exitCode = 1;
    return;
  }

  const removeDirs = [
    ...VALID_PARLORS.filter((p) => p !== parlor).flatMap((p) => [
      `compartments/parlor-${p}`,
      `tasting/parlor-${p}`,
    ]),
    ...VALID_KETTLES.filter((k) => k !== kettle).flatMap((k) => [
      `compartments/kettle-${k}`,
      `tasting/kettle-${k}`,
    ]),
  ];

  for (const rel of removeDirs) {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) {
      warn('skip', `${rel} (not present)`);
      continue;
    }
    if (dryRun) {
      ok('would remove', rel);
    } else {
      fs.rmSync(full, { recursive: true, force: true });
      ok('remove', rel);
    }
  }

  const pkgPath = path.join(root, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const nextScripts = { ...pkg.scripts };
    for (const key of ['dev:nest', 'dev:express', 'dev:react', 'dev:vue', 'dev:svelte']) {
      delete nextScripts[key];
    }
    nextScripts[`dev:${kettle}`] =
      `turbo dev --filter=@ivy/pocket --filter=@ivy/ledger --filter=@ivy/cellar --filter=@ivy/kettle-${kettle} --filter=@ivy/parlor-${parlor}`;

    if (dryRun) {
      ok('would update', 'package.json (prune unused dev:* scripts)');
    } else {
      pkg.scripts = nextScripts;
      fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
      ok('update', 'package.json');
    }
  }

  console.log('');
  say(
    dryRun
      ? `Dry run complete. Would keep parlor-${parlor} + kettle-${kettle}.`
      : `Selected parlor-${parlor} + kettle-${kettle}. Run "pnpm install && pnpm build" to settle the workspace.`,
  );
}
