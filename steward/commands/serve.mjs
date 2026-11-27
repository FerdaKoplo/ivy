import { spawn } from 'node:child_process';
import { fail, say } from '../lib/ui.mjs';

export function runScript(root, scriptName) {
  const child = spawn('pnpm', [scriptName], {
    cwd: root,
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

export function runServe(root, target = 'all') {
  const map = {
    all: 'dev',
    nest: 'dev:nest',
    express: 'dev:express',
    react: 'dev:react',
    vue: 'dev:vue',
    svelte: 'dev:svelte',
  };

  const script = map[target];
  if (!script) {
    fail(
      `Unknown target "${target}"`,
      'Use: all, nest, express, react, vue, or svelte',
    );
    process.exit(1);
  }

  say(`Serving "${target}" via pnpm ${script}...`);
  runScript(root, script);
}
