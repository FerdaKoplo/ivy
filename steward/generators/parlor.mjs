import fs from 'node:fs';
import path from 'node:path';
import { toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

const PARLORS = [
  {
    key: 'react',
    dir: 'compartments/parlor-react',
    hooksTemplate: 'parlor-hooks.ts.tmpl',
    storeTemplate: 'parlor-store.ts.tmpl',
  },
  {
    key: 'vue',
    dir: 'compartments/parlor-vue',
    hooksTemplate: 'parlor-vue-hooks.ts.tmpl',
    storeTemplate: 'parlor-vue-store.ts.tmpl',
  },
  {
    key: 'svelte',
    dir: 'compartments/parlor-svelte',
    hooksTemplate: 'parlor-svelte-hooks.ts.tmpl',
    storeTemplate: 'parlor-svelte-store.ts.tmpl',
  },
];

function resolveParlors(root, filter) {
  return PARLORS.filter((parlor) => {
    if (filter && filter !== 'all' && parlor.key !== filter) return false;
    return fs.existsSync(path.join(root, parlor.dir));
  });
}

export function makeParlorFeature(root, rawName, opts = {}) {
  const names = toNames(rawName);

  for (const parlor of resolveParlors(root, opts.parlor)) {
    writeOnce(
      root,
      `${parlor.dir}/src/features/${names.kebab}/api/use-${names.kebab}.ts`,
      renderTemplate(parlor.hooksTemplate, names),
      opts,
    );
  }
}

export function makeStore(root, rawName, opts = {}) {
  const names = toNames(rawName);

  for (const parlor of resolveParlors(root, opts.parlor)) {
    writeOnce(
      root,
      `${parlor.dir}/src/stores/${names.kebab}-store.ts`,
      renderTemplate(parlor.storeTemplate, names),
      opts,
    );
  }
}
