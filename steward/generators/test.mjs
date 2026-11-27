import { toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';
import { fail } from '../lib/ui.mjs';

const TARGET_DIRS = {
  nest: 'tasting/kettle-nest',
  express: 'tasting/kettle-express',
  react: 'tasting/parlor-react',
  vue: 'tasting/parlor-vue',
  svelte: 'tasting/parlor-svelte',
  ledger: 'tasting/ledger',
  steward: 'tasting/steward',
};

export function makeTest(root, target, rawName, opts = {}) {
  const dir = TARGET_DIRS[target];
  if (!dir) {
    fail(
      `Unknown test target "${target ?? ''}"`,
      `Usage: pnpm ivy make:test <${Object.keys(TARGET_DIRS).join('|')}> <name>`,
    );
    process.exitCode = 1;
    return;
  }

  const names = toNames(rawName);
  writeOnce(
    root,
    `${dir}/${names.kebab}.spec.ts`,
    renderTemplate('unit-test.ts.tmpl', { ...names, target }),
    opts,
  );
}
