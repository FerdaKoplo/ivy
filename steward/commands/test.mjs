import { spawn } from 'node:child_process';
import { fail, say } from '../lib/ui.mjs';

const VALID_TARGETS = [
  'nest',
  'express',
  'react',
  'vue',
  'svelte',
  'ledger',
  'steward',
];

export function runTest(root, targets = [], { watch = false } = {}) {
  const cleaned = targets.filter((t) => t && t !== 'all');
  const invalid = cleaned.filter((t) => !VALID_TARGETS.includes(t));

  if (invalid.length > 0) {
    fail(
      `Unknown test target(s): ${invalid.join(', ')}`,
      `Valid targets: ${VALID_TARGETS.join(', ')}, all`,
    );
    process.exitCode = 1;
    return;
  }

  const vitestArgs = [
    '--filter',
    '@ivy/tasting',
    'exec',
    'vitest',
    ...(watch ? [] : ['run']),
    ...cleaned.flatMap((t) => ['--project', t]),
  ];

  const label = cleaned.length > 0 ? cleaned.join(', ') : 'all suites';
  say(`Tasting ${label}${watch ? ' (watch mode)' : ''}...`);

  const child = spawn('pnpm', vitestArgs, {
    cwd: root,
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}
