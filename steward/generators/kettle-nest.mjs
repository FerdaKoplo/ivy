import fs from 'node:fs';
import path from 'node:path';
import { insertBeforeMarker, toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

export function makeKettleNest(root, rawName, opts = {}) {
  if (!fs.existsSync(path.join(root, 'compartments/kettle-nest'))) {
    return;
  }

  const names = toNames(rawName);
  const base = `compartments/kettle-nest/src/modules/${names.kebab}/${names.kebab}`;

  writeOnce(
    root,
    `${base}.service.ts`,
    renderTemplate('nest-service.ts.tmpl', names),
    opts,
  );
  writeOnce(
    root,
    `${base}.controller.ts`,
    renderTemplate('nest-controller.ts.tmpl', names),
    opts,
  );
  writeOnce(
    root,
    `${base}.module.ts`,
    renderTemplate('nest-module.ts.tmpl', names),
    opts,
  );
  writeOnce(
    root,
    `tasting/kettle-nest/${names.kebab}.spec.ts`,
    renderTemplate('nest-spec.ts.tmpl', names),
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-nest/src/app.module.ts',
    [
      {
        marker: '// ivy:nest-imports',
        snippet: `import { ${names.pascal}Module } from './modules/${names.kebab}/${names.kebab}.module';`,
      },
      {
        marker: '// ivy:nest-modules',
        snippet: `${names.pascal}Module,`,
      },
    ],
    opts,
  );
}
