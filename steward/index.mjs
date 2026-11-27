#!/usr/bin/env node
import process from 'node:process';
import { fail, header, say, table, tone } from './lib/ui.mjs';
import { commands, findCommand } from './registry.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const watch = args.includes('--watch') || args.includes('-w');

function readFlag(name) {
  const prefix = `--${name}=`;
  const inline = args.find((a) => a.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? args[idx + 1] : undefined;
}

const parlor = readFlag('parlor');
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--parlor') {
    i++;
    continue;
  }
  if (!args[i].startsWith('-')) positional.push(args[i]);
}
const [commandName, ...rest] = positional;
const [arg1, arg2] = rest;

function printList() {
  say('Available commands (run via "pnpm ivy <command>"):');
  console.log('');
  table(
    ['COMMAND', 'DESCRIPTION'],
    commands.map((cmd) => [tone.sage(cmd.usage), cmd.description]),
  );
  console.log('');
  say('Options: --dry-run, --watch, --parlor <react|vue|svelte|all>');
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

  await command.run({ root, arg1, arg2, rest, dryRun, watch, parlor });
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
