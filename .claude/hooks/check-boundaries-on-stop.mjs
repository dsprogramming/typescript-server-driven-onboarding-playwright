#!/usr/bin/env node
/**
 * Runs the cross-file architecture guard before a task stops.
 */

import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

function readPayload() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return null;
  }
}

function main() {
  const payload = readPayload();
  if (!payload || payload.stop_hook_active === true) {
    return 0;
  }

  const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const guard = join(root, 'scripts', 'check-boundaries.mjs');
  if (!existsSync(guard)) {
    return 0;
  }

  const result = spawnSync(process.execPath, [guard], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status === 0) {
    return 0;
  }

  const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
  process.stderr.write(
    'Architecture boundaries are violated — fix these before finishing:\n' +
      `${output}\n\nReference: docs/ARCHITECTURE.md, Engineering constitution.\n`,
  );
  return 2;
}

process.exitCode = main();
