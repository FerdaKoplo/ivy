import fs from 'node:fs';
import path from 'node:path';
import { insertBeforeMarker, toNames, writeOnce } from '../lib/fs-utils.mjs';
import { renderTemplate } from '../lib/template.mjs';

export function makeKettleExpress(root, rawName, opts = {}) {
  if (!fs.existsSync(path.join(root, 'compartments/kettle-express'))) {
    return;
  }

  const names = toNames(rawName);
  const base = `compartments/kettle-express/src/modules/${names.kebab}/${names.kebab}`;

  writeOnce(
    root,
    `${base}.service.ts`,
    renderTemplate('express-service.ts.tmpl', names),
    opts,
  );
  writeOnce(
    root,
    `${base}.router.ts`,
    renderTemplate('express-router.ts.tmpl', names),
    opts,
  );
  writeOnce(
    root,
    `tasting/kettle-express/${names.kebab}.spec.ts`,
    renderTemplate('express-spec.ts.tmpl', names),
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-express/src/app.ts',
    [
      {
        marker: '// ivy:express-imports',
        snippet: `import { create${names.pascal}Router } from './modules/${names.kebab}/${names.kebab}.router.js';\nimport type { ${names.pascal}ServicePort } from './modules/${names.kebab}/${names.kebab}.service.js';`,
      },
      {
        marker: '// ivy:express-deps',
        snippet: `${names.camel}Service?: ${names.pascal}ServicePort;`,
      },
      {
        marker: '// ivy:express-routes',
        snippet: `if (deps.${names.camel}Service) {\n  app.use('/api/${names.kebab}', create${names.pascal}Router(deps.${names.camel}Service));\n}`,
      },
    ],
    opts,
  );

  insertBeforeMarker(
    root,
    'compartments/kettle-express/src/index.ts',
    [
      {
        marker: '// ivy:express-index-imports',
        snippet: `import { ${names.pascal}Service } from './modules/${names.kebab}/${names.kebab}.service.js';`,
      },
      {
        marker: '// ivy:express-index-services',
        snippet: `const ${names.camel}Service = new ${names.pascal}Service(connection.db);`,
      },
      {
        marker: '// ivy:express-index-deps',
        snippet: `${names.camel}Service,`,
      },
    ],
    opts,
  );
}
