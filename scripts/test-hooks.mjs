#!/usr/bin/env node
/**
 * Proves that every Claude Code hook in .claude/hooks does what docs/AI-WORKFLOW.md says it does.
 *
 * Each hook is driven with the JSON payload Claude Code would send, against a scratch tree whose outcome
 * is known. A hook that silently stopped blocking fails here instead of in a session where nobody is watching.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hooks = join(root, '.claude', 'hooks');
const guard = join(hooks, 'guard-bash.mjs');
const lintHook = join(hooks, 'lint-changed-file.mjs');
const stopHook = join(hooks, 'check-boundaries-on-stop.mjs');

let checks = 0;
let failures = 0;

function expect(description, condition, details = '') {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.error(`FAIL: ${description}${details ? ` (${details})` : ''}`);
  }
}

function run(script, payload, environment = {}) {
  return spawnSync(process.execPath, [script], {
    input: payload === undefined ? undefined : JSON.stringify(payload),
    encoding: 'utf8',
    env: { ...process.env, ...environment },
  });
}

function hookOutput(result) {
  try {
    return JSON.parse(result.stdout).hookSpecificOutput;
  } catch {
    return null;
  }
}

const scratch = mkdtempSync(join(tmpdir(), 'routeready-hooks-'));

try {
  // The settings file wires each event to the hook that implements it.
  let settings = null;
  try {
    settings = JSON.parse(readFileSync(join(root, '.claude', 'settings.json'), 'utf8'));
  } catch {
    settings = null;
  }
  expect('the Claude settings file parses', settings !== null);
  for (const [event, file] of [
    ['PreToolUse', 'guard-bash.mjs'],
    ['PostToolUse', 'lint-changed-file.mjs'],
    ['Stop', 'check-boundaries-on-stop.mjs'],
  ]) {
    const eventHooks = JSON.stringify(settings?.hooks?.[event] ?? null);
    expect(
      `the settings file wires ${event} to ${file}`,
      eventHooks.includes(file) && existsSync(join(hooks, file)),
      eventHooks,
    );
  }

  const sandbox = settings?.sandbox ?? {};
  const network = sandbox.network ?? {};
  expect('the shared settings enable the Bash sandbox', sandbox.enabled === true);
  expect('the sandbox forbids unsandboxed retries', sandbox.allowUnsandboxedCommands === false);
  expect('the sandbox is required to be available', sandbox.failIfUnavailable === true);
  expect(
    'the sandbox network allow list is only the npm registry',
    JSON.stringify(network.allowedDomains) === JSON.stringify(['registry.npmjs.org']),
    JSON.stringify(network.allowedDomains),
  );
  expect('the sandbox network allow list refuses unknown hosts', network.strictAllowlist === true);
  expect('the sandbox lets the local preview server bind to localhost', network.allowLocalBinding === true);
  expect(
    'the sandbox allows npm its cache outside the working directory',
    JSON.stringify(sandbox.filesystem?.allowWrite) === JSON.stringify(['~/.npm']),
    JSON.stringify(sandbox.filesystem?.allowWrite),
  );
  expect(
    'no command is excluded from the sandbox',
    JSON.stringify(sandbox.excludedCommands) === JSON.stringify([]),
    JSON.stringify(sandbox.excludedCommands),
  );

  // PreToolUse: the Bash guard proves its own rules.
  const guardSelfTest = spawnSync(process.execPath, [guard, '--self-test'], {
    encoding: 'utf8',
  });
  expect('the Bash guard self-test passes', guardSelfTest.status === 0, guardSelfTest.stderr);

  const chainedCommit = run(guard, {
    tool_name: 'Bash',
    tool_input: { command: 'git status && git commit -m x' },
  });
  const denyOutput = hookOutput(chainedCommit);
  expect(
    'the guard answers a chained commit with a deny decision',
    denyOutput?.permissionDecision === 'deny',
    chainedCommit.stdout,
  );

  const install = run(guard, {
    tool_name: 'Bash',
    tool_input: { command: 'npm install' },
  });
  const askOutput = hookOutput(install);
  expect(
    'the guard asks the person before a package install',
    askOutput?.permissionDecision === 'ask',
    install.stdout,
  );

  const readTool = run(guard, {
    tool_name: 'Read',
    tool_input: { file_path: 'AGENTS.md' },
  });
  expect('the guard ignores tools other than Bash', readTool.stdout === '', readTool.stdout);

  // PostToolUse: the ESLint hook, in a scratch project that carries a real configuration.
  const lintRoot = join(scratch, 'lint');
  mkdirSync(lintRoot, { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(lintRoot, 'node_modules'), 'dir');
  writeFileSync(join(lintRoot, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  writeFileSync(
    join(lintRoot, 'eslint.config.js'),
    [
      "import tseslint from 'typescript-eslint';",
      'export default [',
      '  ...tseslint.configs.recommended,',
      "  { files: ['**/*.ts'], rules: { '@typescript-eslint/no-explicit-any': 'error' } },",
      '];',
      '',
    ].join('\n'),
  );
  const violating = join(lintRoot, 'violating.ts');
  const clean = join(lintRoot, 'clean.ts');
  const notes = join(lintRoot, 'notes.md');
  writeFileSync(violating, 'export const value: any = 1;\n');
  writeFileSync(clean, 'export const value = 1;\n');
  writeFileSync(notes, 'not typescript\n');

  const lintEnvironment = { CLAUDE_PROJECT_DIR: lintRoot };
  const violatingResult = run(
    lintHook,
    { tool_name: 'Write', tool_input: { file_path: violating } },
    lintEnvironment,
  );
  expect(
    'a TypeScript file with a violation is returned to the agent',
    violatingResult.status === 2,
    `${violatingResult.status}: ${violatingResult.stderr}`,
  );

  const cleanResult = run(
    lintHook,
    { tool_name: 'Write', tool_input: { file_path: clean } },
    lintEnvironment,
  );
  expect(
    'a clean TypeScript file passes',
    cleanResult.status === 0,
    `${cleanResult.status}: ${cleanResult.stderr}`,
  );

  const notesResult = run(
    lintHook,
    { tool_name: 'Write', tool_input: { file_path: notes } },
    lintEnvironment,
  );
  expect('a non-TypeScript file is ignored', notesResult.status === 0);

  const missingRoot = join(scratch, 'missing');
  mkdirSync(missingRoot, { recursive: true });
  const missingFile = join(missingRoot, 'violating.ts');
  writeFileSync(missingFile, 'export const value: any = 1;\n');
  const missingResult = run(
    lintHook,
    { tool_name: 'Write', tool_input: { file_path: missingFile } },
    { CLAUDE_PROJECT_DIR: missingRoot },
  );
  const missingOutput = hookOutput(missingResult);
  expect(
    'missing dependencies do not block the edit',
    missingResult.status === 0,
    `${missingResult.status}: ${missingResult.stderr}`,
  );
  expect(
    'missing dependencies are reported to the agent',
    typeof missingOutput?.additionalContext === 'string' &&
      missingOutput.additionalContext.includes('ESLint is not installed'),
    missingResult.stdout,
  );

  // Stop: the boundary hook, against stub guards whose verdict is known.
  const stopRoot = join(scratch, 'stop');
  mkdirSync(join(stopRoot, 'scripts'), { recursive: true });
  const stubGuard = join(stopRoot, 'scripts', 'check-boundaries.mjs');
  writeFileSync(
    stubGuard,
    [
      "console.error('src/domain/x.ts:1: error: [BOUND-2] stub violation');",
      'process.exit(1);',
      '',
    ].join('\n'),
  );

  const brokenStop = run(
    stopHook,
    { stop_hook_active: false },
    { CLAUDE_PROJECT_DIR: stopRoot },
  );
  expect(
    'a violated boundary blocks the stop',
    brokenStop.status === 2,
    `${brokenStop.status}: ${brokenStop.stderr}`,
  );
  expect(
    'the blocking message names the rule',
    brokenStop.stderr.includes('[BOUND-2]'),
    brokenStop.stderr,
  );

  const activeStop = run(
    stopHook,
    { stop_hook_active: true },
    { CLAUDE_PROJECT_DIR: stopRoot },
  );
  expect('a stop that is already continuing is not blocked again', activeStop.status === 0);

  writeFileSync(stubGuard, "console.log('Architecture boundaries: OK');\nprocess.exit(0);\n");
  const cleanStop = run(
    stopHook,
    { stop_hook_active: false },
    { CLAUDE_PROJECT_DIR: stopRoot },
  );
  expect('holding boundaries let the stop through', cleanStop.status === 0, cleanStop.stderr);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`Hook self-test failed: ${failures} of ${checks} checks.`);
  process.exitCode = 1;
} else {
  console.log(`Hook self-test passed: ${checks} checks.`);
}
