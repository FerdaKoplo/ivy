import { appendLineIfMissing, toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

export function makeLedger(root, rawName, opts = {}) {
  const names = toNames(rawName);

  writeOnce(
    root,
    `belongings/ledger/src/modules/${names.kebab}.ts`,
    renderTemplate('ledger.ts.tmpl', names),
    opts,
  );

  appendLineIfMissing(
    root,
    'belongings/ledger/src/index.ts',
    `export * from './modules/${names.kebab}.js';`,
    opts,
  );
}
