import { toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

export function makeParlorFeature(root, rawName, opts = {}) {
  const names = toNames(rawName);

  writeOnce(
    root,
    `compartments/parlor/src/features/${names.kebab}/api/use-${names.kebab}.ts`,
    renderTemplate('parlor-hooks.ts.tmpl', names),
    opts,
  );
}

export function makeStore(root, rawName, opts = {}) {
  const names = toNames(rawName);

  writeOnce(
    root,
    `compartments/parlor/src/stores/${names.kebab}-store.ts`,
    renderTemplate('parlor-store.ts.tmpl', names),
    opts,
  );
}
