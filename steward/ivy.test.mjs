import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { collectExpressRoutes, collectNestRoutes } from './commands/routes.mjs';
import { makeModule } from './generators/module.mjs';
import { toNames } from './lib/fs-utils.mjs';
import { renderTemplate } from './lib/template.mjs';
import { findCommand } from './registry.mjs';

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

  it('scaffolds and auto-wires a module across belongings and compartments', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-steward-test-'));
    try {
      const seedFiles = {
        'belongings/ledger/src/index.ts': `export * from './common.js';\n`,
        'belongings/cellar/src/schema/index.ts': `export * from './users';\n`,
        'compartments/kettle-nest/src/app.module.ts': `// ivy:nest-imports\n@Module({\n  imports: [\n    // ivy:nest-modules\n  ],\n})\nexport class AppModule {}\n`,
        'compartments/kettle-express/src/app.ts': `// ivy:express-imports\nexport interface AppDependencies {\n  // ivy:express-deps\n}\nexport function createApp(deps: AppDependencies) {\n  // ivy:express-routes\n}\n`,
        'compartments/kettle-express/src/index.ts': `// ivy:express-index-imports\n// ivy:express-index-services\nconst app = createApp({\n  // ivy:express-index-deps\n});\n`,
      };

      for (const [rel, content] of Object.entries(seedFiles)) {
        const full = path.join(tmp, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content, 'utf8');
      }

      makeModule(tmp, 'tea-blend');

      assert.ok(
        fs.existsSync(
          path.join(tmp, 'belongings/ledger/src/modules/tea-blend.ts'),
        ),
      );
      assert.ok(
        fs.existsSync(
          path.join(tmp, 'belongings/cellar/src/schema/tea-blend.ts'),
        ),
      );
      assert.ok(
        fs.existsSync(
          path.join(
            tmp,
            'compartments/kettle-nest/src/modules/tea-blend/tea-blend.module.ts',
          ),
        ),
      );
      assert.ok(
        fs.existsSync(
          path.join(
            tmp,
            'compartments/kettle-express/src/modules/tea-blend/tea-blend.router.ts',
          ),
        ),
      );
      assert.ok(
        fs.existsSync(
          path.join(
            tmp,
            'compartments/parlor/src/features/tea-blend/api/use-tea-blend.ts',
          ),
        ),
      );

      const appModule = fs.readFileSync(
        path.join(tmp, 'compartments/kettle-nest/src/app.module.ts'),
        'utf8',
      );
      assert.match(appModule, /TeaBlendModule/);

      const expressApp = fs.readFileSync(
        path.join(tmp, 'compartments/kettle-express/src/app.ts'),
        'utf8',
      );
      assert.match(expressApp, /createTeaBlendRouter/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
