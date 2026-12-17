# RouteReady for the web

**A one-to-one TypeScript port of the RouteReady iOS onboarding example, built as a worked example of parity, layered browser automation, and engineering workflow.**

The iOS app at tag [`v0.0.1`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.1) is the specification.
This repository reproduces its behavior with the same copy, rules, configuration contract, and test identifiers, then adds the browser-only parts: Back and Forward, a 320-pixel viewport, keyboard navigation, and Playwright request interception for configuration fixtures.

## Status

**Blocks 0 to 3 are complete; Block 4 is in progress.**
The repository, TypeScript toolchain, boundary guard, documented decisions, Claude Code workspace, and CI job exist, and the complete domain, data, and navigation layers are implemented with 203 unit tests.
The design system, view models, and all six step views exist; the composition root follows. The Playwright suite lands in Blocks 5 to 7, and the Pages deployment in Block 8.
The live demo is not deployed yet; the intended URL is `https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/`.

## What this repository will prove

1. **Parity.** The web app behaves like the iOS app, with a behavior table that lines up row for row, B1 to B18.
2. **Test automation.** A layered Playwright suite runs across Chromium, Firefox, and WebKit, with reports and traces in CI, above fast Vitest unit tests.
3. **Engineering workflow.** Decisions, a Definition of Done, step-by-step commits, executable architecture rules, and an AI-assisted workflow live in Git in the same style as the iOS repository.
4. **Delivery.** GitHub Actions gates changes and deploys a public demo only after every test passes.

This is a demonstration project, not a production service: there is no backend, account, analytics, or persistence.

## Application and stack

| Item | Choice |
|---|---|
| Language | TypeScript 6.0.3 in strict mode, ES modules |
| Application runtime | Plain DOM; no framework |
| Build | Vite 8.4.4 |
| Unit tests | Vitest 5.1.2 |
| End-to-end tests | Playwright 1.66.0, once Block 5 lands |
| Lint | ESLint 10.17.0 with typescript-eslint 8.76.0, strict type-aware rules |
| Node | 24.22.3, pinned in `.nvmrc` |
| Runtime dependencies | None |
| Hosting | Static GitHub Pages project site |
| Exact arithmetic | A small `BigInt`-based decimal module in `src/domain/decimal` |

TypeScript 7 is not used yet because the current typescript-eslint release declares support below 6.1; decision D1 records that trade-off.

## Architecture

The source mirrors the iOS packages as four layers:

```text
src/main.ts
    │
    ▼
composition
    ├──▶ ui ───────▶ domain
    ├──▶ data ─────▶ domain
    └──▶ domain
```

- `domain` owns the pure rules: steps, flow, session, validation, exact decimals, capacity, and weekly-hours parsing.
- `data` owns DTOs, wire mapping, validation into a definition, loading, and the compiled-in fallback.
- `ui` owns the design system, screens, view models, coordinator, and the history adapter.
- `composition` is the only place where concrete loaders, use cases, screens, and history are wired together.

`npm run check:boundaries` enforces the layer graph, the zero-package rule, raw wire identifiers staying in `data`, and domain purity.
ESLint enforces the same direction with `no-restricted-imports` and `no-restricted-globals`, so a violation fails both checks.
The full rules and the browser-navigation design live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PLAN.md](docs/PLAN.md).

## Run it

Install the pinned dependencies (this needs approval under the project rules):

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:5173/typescript-server-driven-onboarding-playwright/`.
The repository name is Vite's base path, so changing the GitHub repository name means changing `vite.config.ts` in the same commit.

Build and preview the static site:

```bash
npm run build
npm run preview
```

Run the same fast gate CI runs:

```bash
npm run verify
```

`npm run verify` runs, in order:

1. every Claude Code hook self-test against scratch trees;
2. the boundary guard's self-test, then the boundary guard itself;
3. strict ESLint;
4. TypeScript with no emit;
5. the Vitest unit suite;
6. the production build.

The Playwright suite is separate because it costs more, as it is in iOS:

```bash
npm run test:e2e
```

The first Playwright tests arrive in Block 5.

Useful narrower commands are `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run check:boundaries`, and `npm run test:hooks`.
The GitHub Actions workflow calls `npm run verify` rather than restating its steps.

## Status of the verification layers

| Layer | Command | Current state |
|---|---|---|
| Hook self-tests | `npm run test:hooks` | 17 checks, passing |
| Boundary guard | `npm run check:boundaries -- --self-test` then `npm run check:boundaries` | Seven rule classes proved; real tree clear |
| Lint and types | `npm run lint`, `npm run typecheck` | Passing |
| Unit tests | `npm run test:unit` | 203 tests across domain, data, navigation, view models, presentation copy, and the session-to-capacity seam |
| End-to-end tests | `npm run test:e2e` | Zero scenarios; Block 5 adds the first |
| Build | `npm run build` | Passing |

Counts are updated in the same commit as the tests that change them.

## AI-assisted development workspace

The tracked workspace under `.claude/` contains:

- four skills: `architecture-rules`, `typescript-testing-style`, `playwright-testing`, and `ci-delivery`;
- five agents: the report-only `architecture-guard`, `decision-auditor`, and `parity-auditor`, plus the writing `unit-test-writer` and `e2e-test-writer`;
- six commands: `/status`, `/start-block`, `/check-dod`, `/finish-block`, `/check-parity`, and `/release-check`;
- three hooks: a Bash guard that asks before package-manager installs, an ESLint hook on edited TypeScript files, and a Stop hook that runs the boundary guard;
- permissions that deny commits, pushes, network clients, secret reads, and GitHub writes.

The Bash guard has its own blocked and allowed examples; `npm run test:hooks` drives every hook with real payloads.
The hooks only run inside Claude Code. Every gate is also an npm script, so other agents and CI get the same checks.

## Documentation

- [docs/README.md](docs/README.md) — the index: where to start and which document answers which question
- [docs/PLAN.md](docs/PLAN.md) — decisions D1 to D20, the behavior contract, work blocks, deferred work, and assumptions
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — layer graph, runtime flow, browser navigation, and the engineering constitution
- [docs/CONFIGURATION.md](docs/CONFIGURATION.md) — flow and product configuration contracts and their web delivery
- [docs/TESTING.md](docs/TESTING.md) — test layers, B1 to B18, fixtures, and commands
- [docs/DEFINITION-OF-DONE.md](docs/DEFINITION-OF-DONE.md) — what has to be true before each block is done
- [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md) — how the agent workspace and the scripts fit together

## What is missing

This section stays honest at every block.

| Gap | Disposition |
|---|---|
| The screens exist but are not yet assembled into the app | Block 4 |
| The Playwright suite, cross-browser CI, and reports do not exist yet | Blocks 5 to 7 |
| Accessibility coverage for zoom, 320-pixel viewport, keyboard, and focus | Block 7 |
| No published demo or Pages workflow | Block 8 |
| No live badges, release, or demo link in this README | Block 9 |
| No backend, authentication, persistence, analytics, or localization | Deliberately out of scope, with revisit triggers in [docs/PLAN.md](docs/PLAN.md#5-deferred-work) |

## License

[MIT](LICENSE).
