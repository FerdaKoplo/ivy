#!/usr/bin/env node
import process from 'node:process';
import { runAbout } from './commands/about.mjs';
import { runDoctor } from './commands/doctor.mjs';
import {
  makeCellar,
  makeLedger,
  makeModule,
  makeParlorFeature,
  makeStore,
} from './commands/make.mjs';
import { runRoutes } from './commands/routes.mjs';
import { runScript, runServe } from './commands/serve.mjs';
import { fail, header, say, table, tone } from './lib/ui.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const positional = args.filter((arg) => !arg.startsWith('--'));
const [command, arg1] = positional;

function printList() {
  say('Available commands (run via "pnpm ivy <command>"):');
  console.log('');
  table(
    ['COMMAND', 'DESCRIPTION'],
    [
      [tone.sage('about'), 'Display Ivy compartments & belongings'],
      [tone.sage('doctor'), 'Check Node, pnpm, .env, belongings, and Cellar DB'],
      [tone.sage('routes [nest|express]'), 'List registered HTTP routes across Kettles'],
      [tone.sage('serve [nest|express|all]'), 'Start Parlor + chosen Kettle(s)'],
      [tone.sage('make:module <name>'), 'Scaffold & wire full-stack module (--dry-run)'],
      [tone.sage('make:ledger <name>'), 'Create Zod schema in @ivy/ledger (alias: make:contract)'],
      [tone.sage('make:cellar <name>'), 'Create Drizzle table in @ivy/cellar (alias: make:schema)'],
      [tone.sage('make:parlor <name>'), 'Create Parlor TanStack Query hooks (alias: make:feature)'],
      [tone.sage('make:store <name>'), 'Create Zustand store in @ivy/parlor'],
      [tone.sage('cellar:generate'), 'Generate Drizzle SQL migrations (alias: db:generate)'],
      [tone.sage('cellar:migrate'), 'Run Drizzle migrations (alias: db:migrate)'],
      [tone.sage('cellar:push'), 'Push schema directly to Cellar DB (alias: db:push)'],
      [tone.sage('cellar:studio'), 'Open Drizzle Studio (alias: db:studio)'],
    ],
  );
  console.log('');
  say('Options: --dry-run (preview file changes on make:* commands)');
}

async function main() {
  header();

  if (!command || command === 'list' || args.includes('--help') || args.includes('-h')) {
    printList();
    return;
  }

  switch (command) {
    case 'about':
      runAbout(root);
      break;
    case 'doctor':
      await runDoctor(root);
      break;
    case 'routes':
      runRoutes(root, arg1 ?? 'all');
      break;
    case 'serve':
      runServe(root, arg1 ?? 'all');
      break;
    case 'make:module':
      makeModule(root, arg1, { dryRun });
      break;
    case 'make:ledger':
    case 'make:contract':
      makeLedger(root, arg1, { dryRun });
      break;
    case 'make:cellar':
    case 'make:schema':
      makeCellar(root, arg1, { dryRun });
      break;
    case 'make:parlor':
    case 'make:feature':
      makeParlorFeature(root, arg1, { dryRun });
      break;
    case 'make:store':
      makeStore(root, arg1, { dryRun });
      break;
    case 'cellar:generate':
    case 'db:generate':
      runScript(root, 'cellar:generate');
      break;
    case 'cellar:migrate':
    case 'db:migrate':
      runScript(root, 'cellar:migrate');
      break;
    case 'cellar:push':
    case 'db:push':
      runScript(root, 'cellar:push');
      break;
    case 'cellar:studio':
    case 'db:studio':
      runScript(root, 'cellar:studio');
      break;
    default:
      fail(`Unknown command "${command}"`);
      console.log('');
      printList();
      process.exit(1);
  }
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
