# AI-assisted development workflow

RouteReady for the web includes a checked-in Claude Code workspace under `.claude/` and an always-on repository contract in [AGENTS.md](../AGENTS.md).
These files configure development assistance only; the site contains no AI model, SDK, API key, or runtime dependency.

The guiding rule is that repeatable checks should be programs rather than reminders.
Prompts handle judgement; scripts and permissions enforce mechanical constraints.

The workspace exists as of Block 0.

## 1. Instruction layer

[AGENTS.md](../AGENTS.md) is the root project contract for every agent.
It defines the specification, product constraints, layer graph, engineering constitution, canonical npm commands, documentation ownership, and the process rules.
[CLAUDE.md](../CLAUDE.md) imports it and adds the Claude-specific workspace.

The detailed rationale stays in `docs/` so the always-loaded file remains operational rather than encyclopedic.

## 2. Skills

Four focused skills live under `.claude/skills/` and are loaded only when relevant:

| Skill | Trigger |
|---|---|
| [`architecture-rules`](../.claude/skills/architecture-rules/SKILL.md) | Creating or moving a TypeScript type, changing imports, or altering ownership |
| [`typescript-testing-style`](../.claude/skills/typescript-testing-style/SKILL.md) | Writing or changing unit tests |
| [`playwright-testing`](../.claude/skills/playwright-testing/SKILL.md) | Writing or changing end-to-end tests, test identifiers, or configuration fixtures |
| [`ci-delivery`](../.claude/skills/ci-delivery/SKILL.md) | Changing workflows, the Pages build, reports, or delivery |

Skills carry file-specific operational detail without filling every session with irrelevant instructions.

## 3. Agents

Five task-specific agents live in `.claude/agents/`:

- [`architecture-guard`](../.claude/agents/architecture-guard.md) reviews layer boundaries, package usage, raw-wire containment, and the product-flow contracts. It has Bash only to run read-only checks, and its instructions forbid writes.
- [`decision-auditor`](../.claude/agents/decision-auditor.md) compares proposals with recorded decisions and revisit triggers, with read and search tools only.
- [`parity-auditor`](../.claude/agents/parity-auditor.md) compares the web B1 to B19 table with the iOS table at tag `v0.0.2` and reports gaps.
- [`unit-test-writer`](../.claude/agents/unit-test-writer.md) writes Vitest tests through the domain, data, and UI seams.
- [`e2e-test-writer`](../.claude/agents/e2e-test-writer.md) writes Playwright scenarios through the scenario, step, and page layers, and is not done until the suite passes.

The three reviewers report and the two writers write, so a finding and its fix are never the same agent's unchecked decision.

The iOS specification is the constraint the parity auditor checks against.
It reads a sibling checkout at `../RouteReady` when one exists (using the tag `v0.0.2`), and otherwise asks the person for the iOS `docs/TESTING.md` rather than guessing.

## 4. Commands

Seven slash commands under `.claude/commands/` encode the workflow:

- `/status` inspects the repository and reports factual progress.
- `/start-block N` loads the correct context and skills before implementation.
- `/check-dod N` checks a block against code, scripts, and its checklist.
- `/finish-block N` verifies, synchronizes documentation, and prints—but never executes—the commit command.
- `/check-parity` compares every B1 to B19 row with the iOS specification and reports mismatches.
- `/release-check` runs both suites, walks the release-readiness checklist with evidence, confirms that quoted counts match the runs, and prints the tag and push commands without running them.
- `/fix-review R1` implements one recorded review finding from [REVIEW-TODO.md](REVIEW-TODO.md), takes the first open finding when called without an argument, and works through a whole severity group with `/fix-review all`.

Each command establishes state from Git, files, tests, and checklists rather than trusting conversational memory.

## 5. Hooks

Three Node hooks are wired in [`.claude/settings.json`](../.claude/settings.json).
A blocking result is returned directly to the coding agent with its reason.
They are Node programs rather than shell or Python programs so the repository needs one toolchain.

- `PreToolUse` for Bash runs [`guard-bash.mjs`](../.claude/hooks/guard-bash.mjs). It reads the whole command line and refuses commits, pushes, history rewrites, skipped Git hooks, network clients, network one-liners, secret and signing-material reads, GitHub writes, package publication, and `sudo`, wherever they appear in a chain or behind a wrapper such as `bash -c`, `env`, or `git -C`.
  Package-manager installs, updates, registry queries, and runners return an `ask` decision instead of a silent allow, so the person approves the download.
- `PostToolUse` for file-editing tools runs [`lint-changed-file.mjs`](../.claude/hooks/lint-changed-file.mjs). TypeScript files are autocorrected and then linted with zero warnings allowed; when ESLint is missing, the hook tells the agent instead of passing silently.
- `Stop` runs [`check-boundaries-on-stop.mjs`](../.claude/hooks/check-boundaries-on-stop.mjs), which invokes the cross-file boundary guard before a task can finish. The hook detects an already-active stop hook to prevent a feedback loop.

Per-file linting catches local issues quickly; the stop hook catches relationships that only become visible across files; the command guard runs before anything happens at all.

[`scripts/test-hooks.mjs`](../scripts/test-hooks.mjs) proves all three by sending each the payload Claude Code would send, in a scratch tree whose outcome is known.
The lint hook is exercised with a real ESLint configuration and a deliberately violating TypeScript file.
The Bash guard also has its own `--self-test` with blocked, asked, and allowed commands, and fails if any deny rule has no blocked example.
`npm run verify` runs the hook test first, so a hook that stopped guarding fails verification rather than a session.

The hooks only run inside Claude Code.
Under any other agent the protections are absent, and the scripts and CI are the same gates.

## 6. Permissions

The shared settings deny:

- `git commit`, `git push`, and history-rewriting or destructive Git commands;
- privilege escalation and the common network clients;
- the `WebFetch` and `WebSearch` tools, because the project works offline except through the package manager;
- reads of `.env`, SSH, AWS, GnuPG, `.netrc`, and signing-material files.

Potentially destructive file or Git restoration commands ask for confirmation.
Package-manager installs, updates, and registry queries ask for confirmation through both the permission rules and the Bash guard.
Verification, builds, tests, linting, staging, and read-only Git inspection are explicitly allowed.
Permission bypass is disabled.

Permission rules match the start of a command, so they are paired with the `PreToolUse` guard, which matches anywhere in it.
Together they are defence in depth for a cooperative agent: a program determined to reach the network can always find a spelling neither recognizes, so the permission lists and the guard are the second line behind the Bash sandbox in section 7.

The important distinction is that “do not commit” is a written rule, an enforced permission, a hook, and a test of that hook.

## 7. What the sandbox closes

An allow list of commands is not an isolation boundary.
An allowed `npm run` executes a script the agent could have added to `package.json`, and an allowed test can run whatever the test imports.
The Bash sandbox is therefore the main isolation and the permissions are the second line.
The committed `.claude/settings.json` sets `sandbox.enabled` to `true`, `sandbox.allowUnsandboxedCommands` to `false`, and `sandbox.failIfUnavailable` to `true`.
A Claude Code session in this repository refuses Bash commands when the sandbox cannot run, instead of running them unsandboxed.

The network allow list contains only `registry.npmjs.org`, so an approved `npm ci` or dependency query works and any other host is not on the list.
`npx playwright install` downloads browsers from Playwright hosts that are not on that list, so it stays a command the person runs outside the session.
The committed file also sets `sandbox.network.strictAllowlist: true`, but the documented scope of that key is user or managed settings: a repository cannot turn it on.
A developer who wants hosts outside the list refused rather than prompted sets it in `~/.claude/settings.json`.
`allowLocalBinding` is on so the Vite preview server used by `npm run test:e2e` can listen on localhost.
`filesystem.allowWrite` adds `~/.npm`, where `npm ci` keeps its cache; every other write stays in the working directory and `$TMPDIR`.
`sandbox.excludedCommands` is empty: no command is let out of the sandbox.

The sandbox is not a security boundary.
Read, Edit and Write, hooks, and MCP servers run outside it, and environment variables and the Keychain are not isolated.
The `permissions.deny` rules for secret reads stay mandatory, and a real boundary is a virtual machine or container without access to the person's keys.
The `/sandbox` command saves a choice in `.claude/settings.local.json` for one developer; the committed `.claude/settings.json` is the shared policy.
For Codex, the developer sets `sandbox_mode = "workspace-write"` with the network disabled in their own configuration.

## 8. Deterministic scripts

- [`scripts/check-boundaries.mjs`](../scripts/check-boundaries.mjs) checks package dependencies, package imports from source, the layer graph, raw wire identifiers, domain globals, the source-file locations, and that the design system and the scaffold stay independent and styles use tokens only. It emits `file:line: error: [BOUND-n] message` and has `--self-test`, which builds a broken tree and proves that every rule class fires.
- [`npm run lint`](../package.json) runs strict ESLint with zero warnings.
- [`npm run typecheck`](../package.json) runs TypeScript with no emit.
- [`scripts/generate-tokens.ts`](../scripts/generate-tokens.ts) writes the token style sheet from `tokens.ts`; a unit test fails when the committed file is out of date.
- `npm run test:unit`, `npm run test:e2e`, and `npm run test:hooks` run the three test layers.
- `npm run verify` runs the hooks, the boundary self-test and check, lint, types, unit tests, and the production build.

```bash
npm run verify
```

The CI workflow calls the same script.
This layered setup keeps AI assistance reproducible for anyone who clones the repository while keeping the shipped application independent of AI tooling.
