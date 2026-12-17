#!/usr/bin/env node
/**
 * PreToolUse guard for Bash: refuses commands the project never lets an agent run.
 *
 * The deny list in settings.json matches the start of a command only, so `git status && git commit`,
 * `bash -c 'git push'`, `git -C . commit`, or `env git commit` would pass it. This hook reads the whole
 * command line and finds a forbidden command wherever it sits in a chain. It is defence in depth for a
 * cooperative agent, not a sandbox.
 *
 * Package-manager commands that install, update, or query a registry return an "ask" decision, so the
 * person approves each one instead of a permission prefix silently letting it through.
 */

import { readFileSync } from 'node:fs';

const START = String.raw`(?:^|[;&|(\`{]|\$\(|\b(?:bash|sh|zsh)\s+-c\s+['"])\s*`;
const WRAPPERS = String.raw`(?:(?:env(?:\s+-\S+)*(?:\s+\w+=\S*)*|command|exec|nohup|time|xargs(?:\s+-\S+)*)\s+)*`;
const GIT = `${START}${WRAPPERS}${String.raw`git(?:\s+(?:-C|-c)\s+\S+|\s+--?[\w-]+(?:=\S+)?)*\s+`}`;
const PACKAGE_MANAGER = `${START}${WRAPPERS}${String.raw`(?:npm|pnpm|yarn|bun)(?:\s+--?[\w-]+(?:=\S+)?)*\s+`}`;
const PACKAGE_RUNNER = `${START}${WRAPPERS}${String.raw`(?:npx|pnpx|bunx)\b`}`;

const RULES = [
  {
    name: 'commit',
    decision: 'deny',
    pattern: new RegExp(`${GIT}commit(?![\\w-])`),
    reason:
      'A person commits by hand: print a ready-to-paste `git commit` command instead (AGENTS.md, process rule 6).',
  },
  {
    name: 'push',
    decision: 'deny',
    pattern: new RegExp(`${GIT}push(?![\\w-])`),
    reason:
      'A person pushes by hand: nothing leaves this machine from an agent session (AGENTS.md, process rule 6).',
  },
  {
    name: 'history',
    decision: 'deny',
    pattern: new RegExp(
      `${GIT}(?:reset\\s+--hard|clean\\s+-\\w*f|rebase|filter-branch|filter-repo|update-ref|branch\\s+-D|stash\\s+(?:drop|clear)|checkout\\s+--\\s+\\.|restore\\s+(?:--staged\\s+)?\\.(?:\\s|$))`,
    ),
    reason: 'This rewrites history or discards work. Describe what is needed and let the person run it.',
  },
  {
    name: 'skip-hooks',
    decision: 'deny',
    pattern: /\s--no-verify\b/,
    reason: 'Git hooks are never skipped.',
  },
  {
    name: 'network',
    decision: 'deny',
    pattern: new RegExp(
      `${START}${WRAPPERS}${String.raw`(?:curl|wget|nc|ncat|netcat|telnet|ssh|scp|sftp|ftp|rsync)\b`}`,
    ),
    reason:
      'The project works offline except through the package manager with approval: no network client runs from an agent session.',
  },
  {
    name: 'network-script',
    decision: 'deny',
    pattern:
      /\b(?:python3?|ruby|perl|node)\b[^;&|]*\s-[ce]\b[^;&|]*(?:urllib|http\.client|socket|requests|fetch\(|Net::HTTP|LWP|https?:\/\/)/,
    reason:
      'The project works offline except through the package manager with approval: a script one-liner may not open a connection either.',
  },
  {
    name: 'secrets',
    decision: 'deny',
    pattern:
      /(?:^|[\s'"=/])(?:\.env(?!\.example\b)(?:\.[\w-]+)?|\.netrc|[\w.-]+\.(?:p8|p12|pem|key))(?=$|[\s'";|&)])|(?:~|\$HOME|\$\{HOME\})\/\.(?:ssh|aws|gnupg)\b|\/\.(?:ssh|aws|gnupg)\//,
    reason: 'Secrets and signing material are never read, copied, or printed.',
  },
  {
    name: 'github-write',
    decision: 'deny',
    pattern: new RegExp(
      `${START}${WRAPPERS}${String.raw`gh\s+(?:\S+\s+(?:create|edit|merge|close|reopen|delete|comment|review|ready|lock|upload)\b|api\b[^;&|]*(?:-X|--method)\s*(?:POST|PATCH|PUT|DELETE))`}`,
      'i',
    ),
    reason: 'Changes on GitHub are made by a person: show the exact command instead.',
  },
  {
    name: 'sudo',
    decision: 'deny',
    pattern: new RegExp(`${START}${WRAPPERS}sudo\\b`),
    reason: 'No privilege escalation in this project.',
  },
  {
    name: 'publish',
    decision: 'deny',
    pattern: new RegExp(`${PACKAGE_MANAGER}(?:publish|unpublish)(?![\\w-])`),
    reason: 'Publishing a package is a person’s action; show the exact command instead.',
  },
  {
    name: 'package-install',
    decision: 'ask',
    pattern: new RegExp(
      `${PACKAGE_MANAGER}(?:install|i|ci|add|remove|rm|uninstall|update|upgrade|up|exec|dlx|x|create|view|info|audit|outdated|search|login|logout|token|owner|access|ping|whoami)(?![\\w-])|${PACKAGE_RUNNER}|${START}${WRAPPERS}${String.raw`corepack\b`}|${START}${WRAPPERS}${String.raw`(?:pnpm|yarn|bun)(?=\s|$)`}`,
    ),
    reason:
      'The package manager is the only network path and needs the person’s approval. Ask, then rerun the command.',
  },
];

export function refusal(command) {
  for (const rule of RULES) {
    if (rule.pattern.test(command)) {
      return rule;
    }
  }
  return null;
}

function readPayload() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return null;
  }
}

function main() {
  const payload = readPayload();
  if (!payload || payload.tool_name !== 'Bash') {
    return 0;
  }
  const command =
    typeof payload.tool_input?.command === 'string' ? payload.tool_input.command : '';
  const broken = refusal(command);
  if (broken === null) {
    return 0;
  }

  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: broken.decision,
        permissionDecisionReason: `guard-bash [${broken.name}]: ${broken.reason}`,
      },
    }),
  );
  return 0;
}

function selfTest() {
  const failures = [];
  const cases = [
    ['deny', 'commit', "git commit -m 'Add the completion screen'"],
    ['deny', 'commit', 'git status && git commit -m x'],
    ['deny', 'commit', "bash -c 'git commit -m x'"],
    ['deny', 'commit', 'git -C . commit -m x'],
    ['deny', 'commit', 'git -c user.name=x commit -m x'],
    ['deny', 'commit', 'env GIT_AUTHOR_NAME=x git commit -m x'],
    ['deny', 'commit', 'git add -A && git commit --amend --no-edit'],
    ['deny', 'commit', 'echo $(git commit -m x)'],
    ['deny', 'push', 'git push'],
    ['deny', 'push', 'git push origin feature/browser-history'],
    ['deny', 'push', 'npm run verify; git push --tags'],
    ['deny', 'history', 'git reset --hard HEAD~1'],
    ['deny', 'history', 'git clean -fdx'],
    ['deny', 'history', 'git rebase -i main'],
    ['deny', 'history', 'git checkout -- .'],
    ['deny', 'history', 'git restore .'],
    ['deny', 'history', 'git stash drop'],
    ['deny', 'history', 'git branch -D feature'],
    ['deny', 'skip-hooks', 'git merge feature --no-verify'],
    ['deny', 'network', 'curl https://example.com'],
    ['deny', 'network', 'npm run build && wget https://example.com/x'],
    ['deny', 'network', 'xargs curl < urls.txt'],
    ['deny', 'network', 'ssh host uptime'],
    ['deny', 'network-script', "node -e 'fetch(\"https://example.com\")'"],
    ['deny', 'network-script', "python3 -c 'import urllib.request'"],
    ['deny', 'secrets', 'cat .env'],
    ['deny', 'secrets', 'cat ./.env.production'],
    ['deny', 'secrets', 'cp ~/.ssh/id_ed25519 /tmp/key'],
    ['deny', 'secrets', 'ls $HOME/.aws'],
    ['deny', 'secrets', 'cat Certificates/dist.p12'],
    ['deny', 'secrets', 'cat ~/.netrc'],
    ['deny', 'github-write', 'gh pr create --fill'],
    ['deny', 'github-write', 'gh issue comment 3 --body x'],
    ['deny', 'github-write', 'gh release create v1.0.0'],
    ['deny', 'github-write', 'gh api -X POST repos/o/r/issues'],
    ['deny', 'sudo', 'sudo npm install -g vite'],
    ['deny', 'publish', 'npm publish'],
    ['deny', 'publish', 'pnpm publish --access public'],
    ['ask', 'package-install', 'npm install'],
    ['ask', 'package-install', 'npm ci'],
    ['ask', 'package-install', 'npm install --save-dev vitest'],
    ['ask', 'package-install', 'npm i'],
    ['ask', 'package-install', 'npm update'],
    ['ask', 'package-install', 'npm exec eslint .'],
    ['ask', 'package-install', 'npm view vite version'],
    ['ask', 'package-install', 'npm audit --json'],
    ['ask', 'package-install', 'npx playwright install chromium'],
    ['ask', 'package-install', 'pnpm add vite'],
    ['ask', 'package-install', 'yarn add vitest'],
    ['ask', 'package-install', 'pnpm dlx create-vite'],
    ['ask', 'package-install', 'corepack npm --version'],
  ];

  for (const [expectedDecision, expectedName, command] of cases) {
    const broken = refusal(command);
    if (
      broken === null ||
      broken.decision !== expectedDecision ||
      broken.name !== expectedName
    ) {
      failures.push(
        `expected [${expectedDecision}:${expectedName}] for "${command}", got ` +
          `${broken === null ? 'allow' : `[${broken.decision}:${broken.name}]`}`,
      );
    }
  }

  const allowed = [
    'git status --short',
    'git log --oneline -5',
    'git diff --stat',
    'git add -A',
    'git show HEAD:AGENTS.md',
    'git tag --list',
    'git commit-graph verify',
    "grep -rn 'git commit' .claude docs",
    'npm run verify',
    'npm run build',
    'npm run lint',
    'npm test',
    'npm ls',
    'node scripts/check-boundaries.mjs',
    'node --version',
    'cat .env.example',
    'grep -rn dotenv docs',
    'gh pr view 12',
    'gh issue list --state open',
    'gh api repos/o/r/pulls',
    "echo 'commit message preview'",
  ];
  for (const command of allowed) {
    const broken = refusal(command);
    if (broken !== null) {
      failures.push(`expected to allow "${command}", got [${broken.decision}:${broken.name}]`);
    }
  }

  const coveredDenied = new Set(cases.filter(([d]) => d === 'deny').map(([, name]) => name));
  for (const rule of RULES.filter((candidate) => candidate.decision === 'deny')) {
    if (!coveredDenied.has(rule.name)) {
      failures.push(`rule [${rule.name}] has no denied example`);
    }
  }

  if (failures.length > 0) {
    console.error('guard-bash self-test failed:');
    for (const failure of failures) {
      console.error(`  ${failure}`);
    }
    return 1;
  }

  console.log(
    `guard-bash self-test passed: ${cases.length} decisions, ${allowed.length} allowed commands, ${RULES.length} rules covered.`,
  );
  return 0;
}

if (process.argv[1] !== undefined && process.argv[1].endsWith('guard-bash.mjs')) {
  if (process.argv[2] === '--self-test') {
    process.exitCode = selfTest();
  } else {
    process.exitCode = main();
  }
}
