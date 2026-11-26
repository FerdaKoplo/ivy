import fs from 'node:fs';
import path from 'node:path';
import { ok, warn } from './ui.mjs';

export function toNames(rawName) {
  if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
    throw new Error(
      `Invalid name "${rawName ?? ''}". Use kebab-case starting with a letter (e.g. "billing" or "tea-orders").`,
    );
  }

  const pascal = rawName
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  const camel = pascal.charAt(0).toLowerCase() + pascal.slice(1);
  const snake = rawName.replace(/-/g, '_');

  return { kebab: rawName, pascal, camel, snake };
}

export function writeOnce(root, relPath, content, { dryRun = false } = {}) {
  const fullPath = path.join(root, relPath);
  if (fs.existsSync(fullPath)) {
    warn('skip', `${relPath} (already exists)`);
    return false;
  }

  if (dryRun) {
    ok('would create', relPath);
    return true;
  }

  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  ok('create', relPath);
  return true;
}

export function appendLineIfMissing(
  root,
  relPath,
  line,
  { dryRun = false } = {},
) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    warn('skip', `${relPath} (file not found)`);
    return false;
  }

  const current = fs.readFileSync(fullPath, 'utf8');
  if (current.includes(line)) {
    return false;
  }

  if (dryRun) {
    ok('would update', `${relPath} (+ ${line})`);
    return true;
  }

  fs.writeFileSync(fullPath, `${current.trimEnd()}\n${line}\n`, 'utf8');
  ok('update', relPath);
  return true;
}

export function insertBeforeMarker(
  root,
  relPath,
  insertions,
  { dryRun = false } = {},
) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    warn('skip', `${relPath} (file not found)`);
    return false;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  let changed = false;

  for (const { marker, snippet } of insertions) {
    if (content.includes(snippet.trim())) continue;
    const idx = content.indexOf(marker);
    if (idx === -1) {
      warn('skip marker', `${marker} missing in ${relPath}`);
      continue;
    }

    const lineStart = content.lastIndexOf('\n', idx) + 1;
    const indent = content.slice(lineStart, idx);
    const formatted = snippet
      .split('\n')
      .map((l) => (l ? `${indent}${l}` : l))
      .join('\n');

    content =
      content.slice(0, lineStart) + formatted + '\n' + content.slice(lineStart);
    changed = true;
  }

  if (!changed) return false;

  if (dryRun) {
    ok('would wire', relPath);
    return true;
  }

  fs.writeFileSync(fullPath, content, 'utf8');
  ok('wire', relPath);
  return true;
}
