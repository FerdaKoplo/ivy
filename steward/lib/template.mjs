import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const TEMPLATES_DIR = new URL('../templates/', import.meta.url);

/**
 * Renders a template file from steward/templates/ by replacing {{token}} placeholders.
 */
export function renderTemplate(fileName, vars) {
  const filePath = fileURLToPath(new URL(fileName, TEMPLATES_DIR));
  const raw = fs.readFileSync(filePath, 'utf8');

  return raw.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match,
  );
}
