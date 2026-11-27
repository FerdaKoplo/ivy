import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const tastingDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(tastingDir, '..');

const exists = (relPath: string) => fs.existsSync(path.join(rootDir, relPath));

function createProject(
  name: string,
  includeDir: string,
  alias?: Record<string, string>,
) {
  return {
    test: {
      name,
      root: tastingDir,
      include: [`${includeDir}/**/*.{spec,test}.{ts,mjs}`],
      environment: 'node' as const,
    },
    ...(alias ? { resolve: { alias } } : {}),
  };
}

const projects = [
  createProject('ledger', 'ledger'),
  createProject('steward', 'steward'),
  ...(exists('compartments/kettle-nest')
    ? [
        createProject('nest', 'kettle-nest', {
          '@kettle-nest': path.join(rootDir, 'compartments/kettle-nest/src'),
        }),
      ]
    : []),
  ...(exists('compartments/kettle-express')
    ? [
        createProject('express', 'kettle-express', {
          '@kettle-express': path.join(
            rootDir,
            'compartments/kettle-express/src',
          ),
        }),
      ]
    : []),
  ...(exists('compartments/parlor-react')
    ? [
        createProject('react', 'parlor-react', {
          '@': path.join(rootDir, 'compartments/parlor-react/src'),
          '@parlor-react': path.join(rootDir, 'compartments/parlor-react/src'),
        }),
      ]
    : []),
  ...(exists('compartments/parlor-vue')
    ? [
        createProject('vue', 'parlor-vue', {
          '@': path.join(rootDir, 'compartments/parlor-vue/src'),
          '@parlor-vue': path.join(rootDir, 'compartments/parlor-vue/src'),
        }),
      ]
    : []),
  ...(exists('compartments/parlor-svelte')
    ? [
        createProject('svelte', 'parlor-svelte', {
          '@': path.join(rootDir, 'compartments/parlor-svelte/src'),
          '@parlor-svelte': path.join(
            rootDir,
            'compartments/parlor-svelte/src',
          ),
        }),
      ]
    : []),
];

export default defineConfig({
  test: {
    projects,
  },
});
