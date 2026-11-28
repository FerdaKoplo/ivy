import fs from 'node:fs';
import path from 'node:path';
import { say, table, tone } from '../lib/ui.mjs';

const COMPARTMENT_META = [
  [
    'compartments/parlor-react',
    '@ivy/parlor-react',
    'React 19 + Vite + Zustand + TanStack Query + shadcn/ui',
    'compartments/parlor-react (:5173)',
  ],
  [
    'compartments/parlor-vue',
    '@ivy/parlor-vue',
    'Vue 3 + Vite + Pinia + Vue Query + shadcn-vue',
    'compartments/parlor-vue (:5174)',
  ],
  [
    'compartments/parlor-svelte',
    '@ivy/parlor-svelte',
    'Svelte 5 + Vite + Svelte Query + shadcn-svelte',
    'compartments/parlor-svelte (:5175)',
  ],
  [
    'compartments/kettle-nest',
    '@ivy/kettle-nest',
    'NestJS 11 Modular Monolith + Zod Pipes',
    'compartments/kettle-nest (:3001)',
  ],
  [
    'compartments/kettle-express',
    '@ivy/kettle-express',
    'Express 5 Modular Monolith + Zod Middleware',
    'compartments/kettle-express (:3002)',
  ],
];

export function runAbout(root) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

  const activeCompartments = COMPARTMENT_META.filter(([dir]) =>
    fs.existsSync(path.join(root, dir)),
  ).map(([, name, role, loc]) => ['Compartment', name, role, loc]);

  table(
    ['KIND', 'NAME', 'ROLE', 'LOCATION'],
    [
      ['Ecosystem', 'Tea Party · Ivy', 'House of Phantena root', tone.muted(pkg.name)],
      ...activeCompartments,
      ['Belonging', '@ivy/ledger', 'Shared Zod schemas & API DTOs', 'belongings/ledger'],
      [
        'Belonging',
        '@ivy/cellar',
        'Drizzle ORM + PostgreSQL 16 schemas',
        'belongings/cellar',
      ],
      [
        'Belonging',
        '@ivy/pocket',
        'Zod-validated environment settings',
        'belongings/pocket',
      ],
      [
        'Belonging',
        '@ivy/palette',
        'Shared Tailwind v4 OKLCH theme tokens',
        'belongings/palette',
      ],
      ['Tasting', '@ivy/tasting', 'Unified Vitest suites for every layer', 'tasting/'],
      ['Steward', 'ivy', 'Artisan-style generators & checks', 'steward/'],
    ],
  );

  console.log('');
  say('Calm, expressionless, and strictly typed.');
}
