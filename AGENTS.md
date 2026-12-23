# AGENTS.md — RouteReady for the web

These are the rules for any coding agent working in this repository, whichever tool runs it.
Claude Code reads them through [CLAUDE.md](CLAUDE.md), which imports this file and adds only what is specific to Claude Code.

RouteReady for the web is a one-to-one TypeScript port of the RouteReady iOS app at tag `v0.0.2` of [the iOS repository](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2).
It is a six-step, configuration-driven onboarding flow for independent couriers, followed by a completion screen, and it estimates weekly delivery stops from transport, equipment, service area, and weekly hours.
It is published as a static site on GitHub Pages and covered end to end by Playwright.

## Status

Blocks 0 to 9 are implemented: the complete domain, data, UI, and composition layers exist, all 16 iOS scenarios plus the browser-only flows run in Chromium, Firefox, WebKit, and a phone viewport, and the app is live on GitHub Pages.
Release v0.1.0 is tagged and published.
Blocks 10 and 11, design 5.0 and its polish, are implemented: the tokens, the font, the artwork, the components, the scenes, the design kit page, the screen plan, the scaffold, every screen, the site icon, and the step transition.
Update this section as each block lands.

`PORTING-BRIEF.md` is the local, ignored kickoff brief. After Block 0 it is history; the tracked documents listed below are authoritative.

## Language policy

All code, comments, identifiers, documentation, and commit messages are written in English.

## Data

Everything the agent reads goes to the model provider, so the data boundary is what the agent may read.

- Forbidden: secrets, keys, tokens, personal data of citizens, production data, database dumps and logs with personal data.
- Test data is synthetic and lives in the repository.
- A project with sensitive data uses only a plan or contract that does not store the data and does not train on it, and records that decision in [`docs/PLAN.md`](docs/PLAN.md).
- Reading files with secrets is blocked in `permissions.deny` (`.env`, `*.pem`, `*.key`, `*.p8`, `*.p12`, `~/.ssh`, `~/.aws`), not only forbidden in the text.
- If you find a secret, stop, tell the person, and treat the secret as compromised and rotated.

## Sandbox

Bash runs in a sandbox; the expected Codex mode is `sandbox_mode = "workspace-write"` with the network disabled.
The shared Claude Code policy is the `sandbox` block in `.claude/settings.json`; its network allow list contains only `registry.npmjs.org`.

## Specification

- The iOS app at tag `v0.0.2` is the specification of behavior, copy, and test identifiers; later iOS commits are not.
- The appearance and the layout come from one later iOS commit, `ee457a22bb0d49bc995907800dbf8112efa4bbe0`: `docs/design` and `LocalPackages/DesignSystem`, as decision D22 records.
- Behavior IDs B1 to B19 come from the iOS `docs/TESTING.md` and keep their meaning here.
- Copy, rules, the estimate, the configuration contract, and the test identifiers match iOS exactly.
- Every deliberate difference from iOS is a recorded decision in [docs/PLAN.md](docs/PLAN.md), never a silent choice.
- The iOS checkout is a reference and is never modified from this repository.

## Product constraints

- Welcome is first, the capacity summary is last, and equipment readiness follows transport selection.
- Changing transport clears equipment readiness because the required set may change.
- Weekly hours accept a point or a comma and must fall within the configured bounds.
- The estimate is hours × base stops per hour × transport multiplier × area multiplier, computed exactly and rounded down once.
- Flow and product configuration become one validated definition; any failure replaces the whole definition with built-in values.
- Back rewinds to the shown step and keeps every answer; Start over is a review with answers kept.
- Finishing the summary shows a completion screen with no way back into the steps; Plan another week starts with empty answers.
- The result is a planning estimate in weekly stops, not a financial promise.
- There is no backend, authentication, persistence, analytics, or network call other than loading the site's own configuration files.

## Technical frame

- TypeScript in strict mode and ES modules with no application framework; time, money, rates, and multipliers use exact decimal arithmetic, never binary floating point.
- Node is pinned in `.nvmrc`; `package-lock.json` is committed and CI uses `npm ci`.
- Zero runtime dependencies. Every development dependency is justified by a recorded decision; no package is added without the person's approval.
- Source layers: `domain`, `data`, `ui`, `composition`, mirroring the iOS packages.
- `domain` imports no other layer, no package, no DOM, and no Node API; `data` imports `domain` and its own files only; `ui` never imports `data` or `composition`; `composition` is the only place that wires concrete pieces together; `src/main.ts` is start-up only.
- `src/ui/design-system` imports nothing from outside itself, and its style sheets use tokens only, with no raw color, size, or duration.
- `src/ui/scaffold` imports the design system and itself only.
- `src/ui/views` only composes components: a view creates and styles no element and writes no raw color or size.
- Raw wire identifiers stay in `data`.
- View models own no navigation and no flow state.
- Browser navigation is owned by the history adapter and coordinator described in decision D3. Callbacks from screens that are no longer active are inert.
- Test identifiers are defined once and shared by the app and the tests.
- Unit tests use Vitest; end-to-end tests use Playwright in layers: scenarios, steps, pages, base, fixtures.
- Production source contains no test hook. Configuration fixtures travel through Playwright request interception and the real loading pipeline.

## Canonical commands

Use the repository's npm scripts rather than hand-written tool commands.
Installing or changing dependencies needs the person's approval.

| Command | Purpose |
|---|---|
| `npm ci` | Install the pinned dependencies; needs approval |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run verify` | Hook self-test, boundary self-test and check, lint, types, unit tests, and build |
| `npm run lint` | Strict ESLint with zero warnings allowed |
| `npm run typecheck` | TypeScript with no emit |
| `npm run check:boundaries` | Check the layer graph, package imports, raw wire IDs, and domain purity |
| `npm run check:boundaries -- --self-test` | Prove the boundary guard detects every rule class |
| `npm run test:unit` | Run the Vitest unit suite |
| `npm run generate:tokens` | Write `tokens.css` from the design tokens in `tokens.ts` |
| `npm run test:hooks` | Prove every Claude Code hook blocks and passes what it should |
| `npm run test:e2e` | Build the site and run the Playwright suite against `vite preview` |

## Engineering constitution

1. Dependencies follow the layer graph in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); no cycles or upward imports.
2. `domain` contains no DOM, browser, Node, UI, loading, persistence, or networking code.
3. `ui` never imports `data` or `composition`.
4. `src/main.ts` contains start-up only; `composition` is the only concrete assembly point.
5. View models do not own navigation, the coordinator, the flow, the session, or a loader.
6. Flow progression is synchronous and platform-independent.
7. Wire identifiers and JSON vocabulary remain inside `data`.
8. Domain quantities are validated value objects; fractional quantities use the exact decimal type.
9. Domain values are immutable or expose only intent methods that preserve their invariants.
10. The client enforces transport-to-equipment and complete-summary prerequisites; changing transport invalidates stale equipment readiness.
11. The application has zero runtime dependencies; development dependencies change only with a recorded decision and the person's approval.

## What is enforced, and where

`npm run verify` is the same gate for every agent. A change that breaks the layer graph, the domain's purity, the raw-wire boundary, lint, types, build, or a test fails it.

The hooks and permissions in `.claude/settings.json` run only inside Claude Code. There the Bash guard refuses commits, pushes, history rewrites, network clients, secret reads, and GitHub writes anywhere in a command chain, and asks before a package-manager install or registry query; the ESLint hook returns violations on an edited TypeScript file; the Stop hook runs the boundary guard. `npm run test:hooks` proves every hook against scratch trees.

There Bash also runs in the sandbox: the permissions are the second line, and the sandbox covers code that an allowed `npm run` executes, including a script the agent could have added to `package.json`.

Under other agents those protections are absent. Run the scripts yourself and treat their verdicts as binding.

## Task guides

The guides live under `.claude/` because Claude Code loads them automatically, but they are plain Markdown and bind every agent.
Read the matching guide before starting the task.

| Before you | Read |
|---|---|
| Create, move, or change the imports or ownership of a TypeScript type | [`.claude/skills/architecture-rules/SKILL.md`](.claude/skills/architecture-rules/SKILL.md) |
| Write or change a unit test | [`.claude/skills/typescript-testing-style/SKILL.md`](.claude/skills/typescript-testing-style/SKILL.md) |
| Write or change anything in `tests/e2e`, a test identifier, or a configuration fixture | [`.claude/skills/playwright-testing/SKILL.md`](.claude/skills/playwright-testing/SKILL.md) |
| Change a workflow, the Pages build, reports, or delivery | [`.claude/skills/ci-delivery/SKILL.md`](.claude/skills/ci-delivery/SKILL.md) |
| Review a change for boundary or decision violations | [`.claude/agents/architecture-guard.md`](.claude/agents/architecture-guard.md) and [`.claude/agents/decision-auditor.md`](.claude/agents/decision-auditor.md) |
| Compare the web behavior table with the iOS specification | [`.claude/agents/parity-auditor.md`](.claude/agents/parity-auditor.md) |
| Prepare a release | [`.claude/commands/release-check.md`](.claude/commands/release-check.md) |

## Process rules

1. Read the relevant recorded decisions in [docs/PLAN.md](docs/PLAN.md) before making a non-trivial implementation choice.
2. Work in numbered blocks; a block has its Definition of Done before it starts, and one block or one clear part of it is one commit.
3. Every commit leaves the repository green, and documentation changes in the same commit as the code it describes.
4. Run the narrowest relevant tests while editing and `npm run verify` before declaring work complete. Run `npm run test:e2e` once it exists and after changing a screen, an identifier, the coordinator, a fixture, or history behavior.
5. Never add a dependency without the person's approval and a recorded decision.
6. Never run `git commit` or `git push`. Show the person one ready-to-paste `git commit` command with a single ANSI-C quoted `-m` instead.
7. Commit messages contain no AI attribution or co-author footer.
8. Every change on GitHub, such as creating the repository, enabling Pages, or opening a pull request, is printed as a command for the person to run, one change per command.
9. Do not read credentials, and do not use the network except through the package manager with the person's approval.
10. End-to-end tests use auto-waiting assertions only, never fixed waits, and assert exact results rather than presence.
11. Hooks and permissions only run under Claude Code; their absence under another agent does not relax the rules they enforce.

## Document map

| Document | Purpose |
|---|---|
| [README.md](README.md) | Entry point: what this repository proves, status, stack, commands, and known gaps |
| [CHANGELOG.md](CHANGELOG.md) | What each version contains |
| [docs/README.md](docs/README.md) | Documentation index: which document answers which question |
| [docs/PLAN.md](docs/PLAN.md) | Recorded decisions D1 to D30, the behavior contract, work blocks, deferred work, and product assumptions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layer graph, runtime flow, navigation, and the engineering constitution |
| [docs/CONFIGURATION.md](docs/CONFIGURATION.md) | The flow and product configuration contracts and their web delivery |
| [docs/TESTING.md](docs/TESTING.md) | Test layers, B1 to B19 mapped to the tests that prove them, fixtures, and commands |
| [docs/DEFINITION-OF-DONE.md](docs/DEFINITION-OF-DONE.md) | Global and per-block acceptance criteria |
| [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md) | How instructions, skills, agents, commands, hooks, permissions, and scripts fit together |
| [docs/REVIEW-TODO.md](docs/REVIEW-TODO.md) | Review findings with acceptance criteria |
| [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) | What the public site exposes, who might attack it, and the controls |
| [docs/DELIVERY.md](docs/DELIVERY.md) | CI, reports, GitHub Pages setup, releases, and troubleshooting |

## Reviewing this repository

A reviewer's agent can check the repository's claims without changing anything:

1. Run `npm run verify`, then `npm run test:e2e` once the suite exists.
2. Compare the counts and statuses in `README.md` and `docs/TESTING.md` with what those runs printed.
3. Pick behaviors from the table in `docs/TESTING.md` and confirm that the named tests assert them.
4. Check the decisions in `docs/PLAN.md` against the source layers and the iOS specification at tag `v0.0.2`.
