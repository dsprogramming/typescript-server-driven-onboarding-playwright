# CLAUDE.md — RouteReady for the web

The rules for every agent live in AGENTS.md, imported here so that Claude Code and other tools read one source:

@AGENTS.md

## Claude workspace

This section adds what exists only in Claude Code.

- Commands: `/status`, `/start-block N`, `/check-dod N`, `/finish-block N`, `/check-parity`, `/release-check`, and `/fix-review`.
- Agents: `architecture-guard`, `decision-auditor`, and `parity-auditor` report without editing; `unit-test-writer` writes Vitest tests; `e2e-test-writer` writes Playwright tests.
- Skills: `architecture-rules`, `typescript-testing-style`, `playwright-testing`, and `ci-delivery`, which are the task guides listed in AGENTS.md; load the matching skill instead of reading the file by path.
- `PreToolUse` hook: `guard-bash.mjs` refuses commits, pushes, history rewrites, network clients, secret reads, and GitHub writes anywhere in a command chain, and asks the person before a package-manager install or registry query.
- `PostToolUse` hook: `lint-changed-file.mjs` autocorrects and strictly lints an edited TypeScript file, and reports missing ESLint dependencies instead of passing silently.
- `Stop` hook: `check-boundaries-on-stop.mjs` runs the cross-file boundary guard before a task ends.
- Every hook is proved by `npm run test:hooks` against real files, and the Bash guard also has its own `--self-test`.
- Permissions: commits, pushes, destructive Git, privilege escalation, network clients, web fetches and searches, and secret or signing-material reads are denied in `.claude/settings.json`; package-manager installs and registry queries ask for approval; the Bash guard covers chained and wrapped forms that prefix rules miss.
- The hooks only run inside Claude Code. Under any other agent or in CI, the same checks are the npm scripts, so run `npm run verify` yourself.
