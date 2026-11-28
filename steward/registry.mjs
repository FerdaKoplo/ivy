import { runAbout } from './commands/about.mjs';
import { runDoctor } from './commands/doctor.mjs';
import { runRoutes } from './commands/routes.mjs';
import { runSelect } from './commands/select.mjs';
import { runScript, runServe } from './commands/serve.mjs';
import { runSetup } from './commands/setup.mjs';
import { runTest } from './commands/test.mjs';
import { makeCellar } from './generators/cellar.mjs';
import { makeLedger } from './generators/ledger.mjs';
import { makeModule } from './generators/module.mjs';
import { makeParlorFeature, makeStore } from './generators/parlor.mjs';
import { makeTest } from './generators/test.mjs';

export const commands = [
  {
    name: 'about',
    usage: 'about',
    description: 'Display active Ivy compartments, belongings, & tasting',
    run: ({ root }) => runAbout(root),
  },
  {
    name: 'doctor',
    usage: 'doctor',
    description: 'Check Node, pnpm, .env, belongings, and Cellar DB',
    run: ({ root }) => runDoctor(root),
  },
  {
    name: 'setup',
    usage: 'setup',
    description: 'Initialize .env, build workspace, push & seed Cellar (--dry-run)',
    run: ({ root, dryRun }) => runSetup(root, { dryRun }),
  },
  {
    name: 'routes',
    usage: 'routes [nest|express]',
    description: 'List registered HTTP routes across Kettles',
    run: ({ root, arg1 }) => runRoutes(root, arg1 ?? 'all'),
  },
  {
    name: 'serve',
    usage: 'serve [react|vue|svelte|nest|express|all]',
    description: 'Start Parlor and Kettle dev servers',
    run: ({ root, arg1 }) => runServe(root, arg1 ?? 'all'),
  },
  {
    name: 'test',
    aliases: ['taste'],
    usage: 'test [nest|express|react|vue|svelte|ledger|steward]',
    description: 'Run unified unit tests from tasting/ (--watch)',
    run: ({ root, rest, watch }) => runTest(root, rest, { watch }),
  },
  {
    name: 'select',
    aliases: ['prune'],
    usage: 'select <react|vue|svelte> <nest|express>',
    description: 'Keep one Parlor + one Kettle and prune the rest',
    run: ({ root, arg1, arg2, dryRun }) => runSelect(root, arg1, arg2, { dryRun }),
  },
  {
    name: 'make:module',
    aliases: ['make:resource'],
    usage: 'make:module <name>',
    description: 'Scaffold & wire full-CRUD module + tasting specs',
    run: ({ root, arg1, dryRun, parlor }) => makeModule(root, arg1, { dryRun, parlor }),
  },
  {
    name: 'make:test',
    aliases: ['make:spec'],
    usage: 'make:test <target> <name>',
    description: 'Scaffold a unit test file inside tasting/<target>/',
    run: ({ root, arg1, arg2, dryRun }) => makeTest(root, arg1, arg2, { dryRun }),
  },
  {
    name: 'make:ledger',
    aliases: ['make:contract'],
    usage: 'make:ledger <name>',
    description: 'Create Zod schema in @ivy/ledger',
    run: ({ root, arg1, dryRun }) => makeLedger(root, arg1, { dryRun }),
  },
  {
    name: 'make:cellar',
    aliases: ['make:schema'],
    usage: 'make:cellar <name>',
    description: 'Create Drizzle table in @ivy/cellar',
    run: ({ root, arg1, dryRun }) => makeCellar(root, arg1, { dryRun }),
  },
  {
    name: 'make:parlor',
    aliases: ['make:feature'],
    usage: 'make:parlor <name>',
    description: 'Create TanStack Query CRUD hooks for active Parlor(s)',
    run: ({ root, arg1, dryRun, parlor }) =>
      makeParlorFeature(root, arg1, { dryRun, parlor }),
  },
  {
    name: 'make:store',
    usage: 'make:store <name>',
    description: 'Create store (Zustand / Pinia / Svelte) in active Parlor(s)',
    run: ({ root, arg1, dryRun, parlor }) => makeStore(root, arg1, { dryRun, parlor }),
  },
  ...['generate', 'migrate', 'push', 'seed', 'studio'].map((action) => ({
    name: `cellar:${action}`,
    aliases: [`db:${action}`],
    usage: `cellar:${action}`,
    description: `Run "${action}" against @ivy/cellar`,
    run: ({ root }) => runScript(root, `cellar:${action}`),
  })),
];

export function findCommand(name) {
  return commands.find((cmd) => cmd.name === name || cmd.aliases?.includes(name));
}
