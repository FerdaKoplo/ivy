#!/usr/bin/env node
import process from 'node:process';
import { fail, header, say, table, tone } from './lib/ui.mjs';
import { commands, findCommand } from './registry.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [commandName, arg1] = args.filter((arg) => !arg.startsWith('--'));

function printList() {
  say('Available commands (run via "pnpm ivy <command>"):');
  console.log('');
  table(
    ['COMMAND', 'DESCRIPTION'],
    commands.map((cmd) => [tone.sage(cmd.usage), cmd.description]),
  );
  console.log('');
  say('Options: --dry-run (preview file changes on make:* commands)');
}

async function main() {
  header();

  if (
    !commandName ||
    commandName === 'list' ||
    args.includes('--help') ||
    args.includes('-h')
  ) {
    printList();
    return;
  }

  const command = findCommand(commandName);
  if (!command) {
    fail(`Unknown command "${commandName}"`);
    console.log('');
    printList();
    process.exit(1);
  }

  await command.run({ root, arg1, dryRun });
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
