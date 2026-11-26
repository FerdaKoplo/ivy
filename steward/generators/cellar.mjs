import { appendLineIfMissing, toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

export function makeCellar(root, rawName, opts = {}) {
  const names = toNames(rawName);

  writeOnce(
    root,
    `belongings/cellar/src/schema/${names.kebab}.ts`,
    renderTemplate('cellar.ts.tmpl', names),
    opts,
  );

  appendLineIfMissing(
    root,
    'belongings/cellar/src/schema/index.ts',
    `export * from './${names.kebab}';`,
    opts,
  );
}
