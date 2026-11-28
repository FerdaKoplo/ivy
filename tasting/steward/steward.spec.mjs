import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  collectExpressRoutes,
  collectNestRoutes,
} from '../../steward/commands/routes.mjs';
import { runSelect } from '../../steward/commands/select.mjs';
import { makeModule } from '../../steward/generators/module.mjs';
import { makeTest } from '../../steward/generators/test.mjs';
import { toNames } from '../../steward/lib/fs-utils.mjs';
import { renderTemplate } from '../../steward/lib/template.mjs';
import { findCommand } from '../../steward/registry.mjs';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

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
    'belongings/ledger/src/index.ts': "export * from './common.js';\n",
    'belongings/cellar/src/schema/index.ts': "export * from './users';\n",
    'compartments/parlor-react/package.json': '{}',
    'compartments/parlor-vue/package.json': '{}',
    'compartments/parlor-svelte/package.json': '{}',
    'compartments/kettle-nest/src/app.module.ts':
      '// ivy:nest-imports\n@Module({\n  imports: [\n    // ivy:nest-modules\n  ],\n})\nexport class AppModule {}\n',
    'compartments/kettle-express/src/app.ts':
      '// ivy:express-imports\nexport interface AppDependencies {\n  // ivy:express-deps\n}\nexport function createApp(deps: AppDependencies) {\n  // ivy:express-routes\n}\n',
    'compartments/kettle-express/src/index.ts':
      '// ivy:express-index-imports\n// ivy:express-index-services\nconst app = createApp({\n  // ivy:express-index-deps\n});\n',
    'tasting/parlor-react/app-store.spec.ts': '',
    'tasting/parlor-vue/app-store.spec.ts': '',
    'tasting/parlor-svelte/app-store.spec.ts': '',
    'tasting/kettle-nest/users.spec.ts': '',
    'tasting/kettle-express/users.spec.ts': '',
  };

  for (const [rel, content] of Object.entries(seedFiles)) {
    const full = path.join(tmp, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

describe('Ivy Steward CLI', () => {
  it('converts kebab-case names consistently', () => {
    expect(toNames('tea-orders')).toEqual({
      kebab: 'tea-orders',
      pascal: 'TeaOrders',
      camel: 'teaOrders',
      snake: 'tea_orders',
    });
  });

  it('renders templates and resolves command aliases from registry', () => {
    const rendered = renderTemplate('cellar.ts.tmpl', toNames('tea-orders'));
    expect(rendered).toMatch(/pgTable\('tea_orders'/);
    expect(findCommand('make:contract')?.name).toBe('make:ledger');
    expect(findCommand('make:resource')?.name).toBe('make:module');
    expect(findCommand('taste')?.name).toBe('test');
    expect(findCommand('prune')?.name).toBe('select');
    expect(findCommand('setup')?.name).toBe('setup');
    expect(findCommand('db:seed')?.name).toBe('cellar:seed');
    expect(findCommand('db:push')?.name).toBe('cellar:push');
  });

  it('collects routes from both kettle-nest and kettle-express', () => {
    const nestRoutes = collectNestRoutes(workspaceRoot);
    const expressRoutes = collectExpressRoutes(workspaceRoot);

    expect(nestRoutes.some((r) => r.method === 'GET' && r.path === '/api/users')).toBe(
      true,
    );
    expect(
      expressRoutes.some((r) => r.method === 'POST' && r.path === '/api/users'),
    ).toBe(true);
  });

  it('scaffolds full-CRUD module with specs under tasting/', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-steward-test-'));
    try {
      seedWorkspace(tmp);
      makeModule(tmp, 'tea-blend');

      for (const rel of [
        'belongings/ledger/src/modules/tea-blend.ts',
        'belongings/cellar/src/schema/tea-blend.ts',
        'compartments/kettle-nest/src/modules/tea-blend/tea-blend.module.ts',
        'tasting/kettle-nest/tea-blend.spec.ts',
        'compartments/kettle-express/src/modules/tea-blend/tea-blend.router.ts',
        'tasting/kettle-express/tea-blend.spec.ts',
        'compartments/parlor-react/src/features/tea-blend/api/use-tea-blend.ts',
        'compartments/parlor-vue/src/features/tea-blend/api/use-tea-blend.ts',
        'compartments/parlor-svelte/src/features/tea-blend/api/use-tea-blend.ts',
      ]) {
        expect(fs.existsSync(path.join(tmp, rel)), `missing ${rel}`).toBe(true);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('scaffolds standalone unit tests under tasting/<target>/', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-maketest-'));
    try {
      makeTest(tmp, 'react', 'cart-store');
      makeTest(tmp, 'nest', 'billing');
      expect(
        fs.existsSync(path.join(tmp, 'tasting/parlor-react/cart-store.spec.ts')),
      ).toBe(true);
      expect(fs.existsSync(path.join(tmp, 'tasting/kettle-nest/billing.spec.ts'))).toBe(
        true,
      );
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('prunes unselected compartments and their tasting folders via select', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ivy-select-test-'));
    try {
      seedWorkspace(tmp);
      runSelect(tmp, 'vue', 'nest');

      expect(fs.existsSync(path.join(tmp, 'compartments/parlor-vue'))).toBe(true);
      expect(fs.existsSync(path.join(tmp, 'tasting/parlor-vue'))).toBe(true);
      expect(fs.existsSync(path.join(tmp, 'tasting/kettle-nest'))).toBe(true);
      expect(fs.existsSync(path.join(tmp, 'tasting/parlor-react'))).toBe(false);
      expect(fs.existsSync(path.join(tmp, 'tasting/parlor-svelte'))).toBe(false);
      expect(fs.existsSync(path.join(tmp, 'tasting/kettle-express'))).toBe(false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
