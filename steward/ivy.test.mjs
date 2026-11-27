import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { collectExpressRoutes, collectNestRoutes } from './commands/routes.mjs';
import { runSelect } from './commands/select.mjs';
import { makeModule } from './generators/module.mjs';
import { toNames } from './lib/fs-utils.mjs';
import { renderTemplate } from './lib/template.mjs';
import { findCommand } from './registry.mjs';

function seedWorkspace(tmp) {
  const seedFiles = {
    'package.json': JSON.stringify({
      name: 'ivy',
      scripts: {
        'dev:nest': 'old',
        'dev:express': 'old',
        'dev:react': 'old',
        'dev:vue': 'old',
        'dev:svelte': 'old',
      },
    }),
    'belongings/ledger/src/index.ts': `export * from './common.js';\n`,
    'belongings/cellar/src/schema/index.ts': `export * from './users';\n`,
    'compartments/parlor-react/package.json': '{}',
    'compartments/parlor-vue/package.json': '{}',
    'compartments/parlor-svelte/package.json': '{}',
    'compartments/kettle-nest/src/app.module.ts': `// ivy:nest-imports\n@Module({\n  imports: [\n    // ivy:nest-modules\n  ],\n})\nexport class AppModule {}\n`,
    'compartments/kettle-express/src/app.ts': `// ivy:express-imports\nexport interface AppDependencies {\n  // ivy:express-deps\n}\nexport function createApp(deps: AppDependencies) {\n  // ivy:express-routes\n}\n`,
    'compartments/kettle-express/src/index.ts': `// ivy:express-index-imports\n// ivy:express-index-services\nconst app = createApp({\n  // ivy:express-index-deps\n});\n`,
  };

  for (const [rel, content] of Object.entries(seedFiles)) {
    const full = path.join(tmp, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

describe('Ivy Steward CLI', () => {
  it('converts kebab-case names consistently', () => {
    assert.deepEqual(toNames('tea-orders'), {
      kebab: 'tea-orders',
      pascal: 'TeaOrders',
      camel: 'teaOrders',
      snake: 'tea_orders',
    });
  });

  it('renders templates and resolves command aliases from registry', () => {
    const rendered = renderTemplate('cellar.ts.tmpl', toNames('tea-orders'));
    assert.match(rendered, /pgTable\('tea_orders'/);
    assert.equal(findCommand('make:contract')?.name, 'make:ledger');
    assert.equal(findCommand('make:resource')?.name, 'make:module');
    assert.equal(findCommand('prune')?.name, 'select');
    assert.equal(findCommand('db:push')?.name, 'cellar:push');
  });

  it('collects routes from both kettle-nest and kettle-express', () => {
    const root = process.cwd();
    const nestRoutes = collectNestRoutes(root);
    const expressRoutes = collectExpressRoutes(root);

    assert.ok(
      nestRoutes.some((r) => r.method === 'GET' && r.path === '/api/users'),
    );
    assert.ok(
      expressRoutes.some((r) => r.method === 'POST' && r.path === '/api/users'),
    );
  });

  it('scaffolds full-CRUD module, specs, and hooks across all parlors & kettles', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-steward-test-'));
    try {
      seedWorkspace(tmp);
      makeModule(tmp, 'tea-blend');

      for (const rel of [
        'belongings/ledger/src/modules/tea-blend.ts',
        'belongings/cellar/src/schema/tea-blend.ts',
        'compartments/kettle-nest/src/modules/tea-blend/tea-blend.module.ts',
        'compartments/kettle-nest/src/modules/tea-blend/tea-blend.spec.ts',
        'compartments/kettle-express/src/modules/tea-blend/tea-blend.router.ts',
        'compartments/kettle-express/src/modules/tea-blend/tea-blend.spec.ts',
        'compartments/parlor-react/src/features/tea-blend/api/use-tea-blend.ts',
        'compartments/parlor-vue/src/features/tea-blend/api/use-tea-blend.ts',
        'compartments/parlor-svelte/src/features/tea-blend/api/use-tea-blend.ts',
      ]) {
        assert.ok(fs.existsSync(path.join(tmp, rel)), `missing ${rel}`);
      }

      const router = fs.readFileSync(
        path.join(tmp, 'compartments/kettle-express/src/modules/tea-blend/tea-blend.router.ts'),
        'utf8',
      );
      assert.match(router, /router\.patch/);
      assert.match(router, /router\.delete/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('prunes unselected parlors and kettles via select', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-select-test-'));
    try {
      seedWorkspace(tmp);
      runSelect(tmp, 'vue', 'nest');

      assert.ok(fs.existsSync(path.join(tmp, 'compartments/parlor-vue')));
      assert.ok(fs.existsSync(path.join(tmp, 'compartments/kettle-nest')));
      assert.ok(!fs.existsSync(path.join(tmp, 'compartments/parlor-react')));
      assert.ok(!fs.existsSync(path.join(tmp, 'compartments/parlor-svelte')));
      assert.ok(!fs.existsSync(path.join(tmp, 'compartments/kettle-express')));

      const pkg = JSON.parse(fs.readFileSync(path.join(tmp, 'package.json'), 'utf8'));
      assert.match(pkg.scripts['dev:nest'], /@ivy\/parlor-vue/);
      assert.equal(pkg.scripts['dev:express'], undefined);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
