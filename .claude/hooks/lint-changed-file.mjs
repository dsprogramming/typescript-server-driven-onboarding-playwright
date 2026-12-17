#!/usr/bin/env node
/**
 * Autocorrects and strictly lints the TypeScript file from a PostToolUse event.
 *
 * Exit 2 returns the violations to the agent so it fixes them in the same step.
 * Missing dependencies are reported instead of passed silently: a gate that disappears without a word
 * is worse than no gate, because everyone keeps trusting it.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isAbsolute, join, resolve } from 'node:path';

function readPayload() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return null;
  }
}

function reportToAgent(message) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: message,
      },
    }),
  );
}

function main() {
  const payload = readPayload();
  if (!payload) {
    return 0;
  }

  const rawPath = payload.tool_input?.file_path;
  if (typeof rawPath !== 'string' || !/\.(?:ts|tsx|mts|cts)$/.test(rawPath)) {
    return 0;
  }

  const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const file = isAbsolute(rawPath) ? rawPath : resolve(root, rawPath);
  if (!existsSync(file) || !statSync(file).isFile()) {
    return 0;
  }

  const binary = join(
    root,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'eslint.cmd' : 'eslint',
  );
  if (!existsSync(binary)) {
    reportToAgent(
      'ESLint is not installed, so the edited TypeScript file was not linted. ' +
        'Dependencies must be installed with the person’s approval: ask, then run npm ci.',
    );
    return 0;
  }

  const result = spawnSync(binary, ['--fix', '--max-warnings=0', file], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.error) {
    reportToAgent(`ESLint could not run: ${result.error.message}`);
    return 0;
  }

  if (result.status !== 0) {
    const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    process.stderr.write(
      `ESLint violations in ${file} — fix them before continuing:\n${output}\n`,
    );
    return 2;
  }

  return 0;
}

process.exitCode = main();
