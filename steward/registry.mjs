import { runAbout } from './commands/about.mjs';
import { runDoctor } from './commands/doctor.mjs';
import { runRoutes } from './commands/routes.mjs';
import { runScript, runServe } from './commands/serve.mjs';
import { makeCellar } from './generators/cellar.mjs';
import { makeLedger } from './generators/ledger.mjs';
import { makeModule } from './generators/module.mjs';
import { makeParlorFeature, makeStore } from './generators/parlor.mjs';

export const commands = [
  {
    name: 'about',
    usage: 'about',
    description: 'Display Ivy compartments & belongings',
    run: ({ root }) => runAbout(root),
  },
  {
    name: 'doctor',
    usage: 'doctor',
    description: 'Check Node, pnpm, .env, belongings, and Cellar DB',
    run: ({ root }) => runDoctor(root),
  },
  {
    name: 'routes',
    usage: 'routes [nest|express]',
    description: 'List registered HTTP routes across Kettles',
    run: ({ root, arg1 }) => runRoutes(root, arg1 ?? 'all'),
  },
  {
    name: 'serve',
    usage: 'serve [nest|express|all]',
    description: 'Start Parlor + chosen Kettle(s)',
    run: ({ root, arg1 }) => runServe(root, arg1 ?? 'all'),
  },
  {
    name: 'make:module',
    usage: 'make:module <name>',
    description: 'Scaffold & wire full-stack module (--dry-run)',
    run: ({ root, arg1, dryRun }) => makeModule(root, arg1, { dryRun }),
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
    description: 'Create Parlor TanStack Query hooks',
    run: ({ root, arg1, dryRun }) => makeParlorFeature(root, arg1, { dryRun }),
  },
  {
    name: 'make:store',
    usage: 'make:store <name>',
    description: 'Create Zustand store in @ivy/parlor',
    run: ({ root, arg1, dryRun }) => makeStore(root, arg1, { dryRun }),
  },
  ...['generate', 'migrate', 'push', 'studio'].map((action) => ({
    name: `cellar:${action}`,
    aliases: [`db:${action}`],
    usage: `cellar:${action}`,
    description: `Run Drizzle Kit "${action}" against @ivy/cellar`,
    run: ({ root }) => runScript(root, `cellar:${action}`),
  })),
];

export function findCommand(name) {
  return commands.find(
    (cmd) => cmd.name === name || cmd.aliases?.includes(name),
  );
}
