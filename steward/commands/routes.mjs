import fs from 'node:fs';
import path from 'node:path';
import { say, table, tone } from '../lib/ui.mjs';

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function joinRoute(prefix, subPath) {
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, '');
  const cleanSub = subPath.replace(/^\/+|\/+$/g, '');
  const parts = [cleanPrefix, cleanSub].filter(Boolean);
  return `/${parts.join('/')}`;
}

export function collectNestRoutes(root) {
  const controllers = walkFiles(
    path.join(root, 'compartments/kettle-nest/src/modules'),
  ).filter((file) => file.endsWith('.controller.ts'));
  const routes = [];

  for (const file of controllers) {
    const src = fs.readFileSync(file, 'utf8');
    const ctrlMatch = src.match(/@Controller\(['"]([^'"]*)['"]\)/);
    const prefix = ctrlMatch ? ctrlMatch[1] : '';
    const rel = path.relative(root, file);

    const methodRegex =
      /@(Get|Post|Put|Patch|Delete)\((?:['"]([^'"]*)['"])?\)\s*(?:@[^\n]+\s*)*(?:async\s+)?([a-zA-Z0-9_]+)\s*\(/g;

    for (const match of src.matchAll(methodRegex)) {
      routes.push({
        compartment: 'kettle-nest',
        method: match[1].toUpperCase(),
        path: joinRoute(prefix, match[2] ?? ''),
        handler: `${rel}#${match[3]}`,
      });
    }
  }

  return routes;
}

export function collectExpressRoutes(root) {
  const appPath = path.join(root, 'compartments/kettle-express/src/app.ts');
  if (!fs.existsSync(appPath)) return [];

  const appSrc = fs.readFileSync(appPath, 'utf8');
  const mountMap = new Map();

  for (const match of appSrc.matchAll(
    /app\.use\(\s*['"]([^'"]+)['"]\s*,\s*(create[A-Za-z0-9_]+Router)\(/g,
  )) {
    mountMap.set(match[2], match[1]);
  }

  const routers = walkFiles(
    path.join(root, 'compartments/kettle-express/src/modules'),
  ).filter((file) => file.endsWith('.router.ts'));

  const routes = [];
  for (const file of routers) {
    const src = fs.readFileSync(file, 'utf8');
    const fnMatch = src.match(/export function (create[A-Za-z0-9_]+Router)/);
    const prefix = (fnMatch && mountMap.get(fnMatch[1])) ?? '';
    const rel = path.relative(root, file);

    for (const match of src.matchAll(
      /router\.(get|post|put|patch|delete)\(\s*['"]([^'"]*)['"]/g,
    )) {
      routes.push({
        compartment: 'kettle-express',
        method: match[1].toUpperCase(),
        path: joinRoute(prefix, match[2]),
        handler: rel,
      });
    }
  }

  return routes;
}

export function runRoutes(root, filter = 'all') {
  const wantNest = filter === 'all' || filter === 'nest';
  const wantExpress = filter === 'all' || filter === 'express';

  const rows = [
    ...(wantNest ? collectNestRoutes(root) : []),
    ...(wantExpress ? collectExpressRoutes(root) : []),
  ];

  if (rows.length === 0) {
    say('No routes found.');
    return;
  }

  table(
    ['COMPARTMENT', 'METHOD', 'PATH', 'HANDLER'],
    rows.map((r) => [
      r.compartment,
      tone.sage(r.method),
      r.path,
      tone.muted(r.handler),
    ]),
  );
  console.log('');
  say(`${rows.length} route(s) registered.`);
}
