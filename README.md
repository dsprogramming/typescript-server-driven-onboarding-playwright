# RouteReady for the web

**A one-to-one TypeScript port of the RouteReady iOS onboarding example, built as a worked example of parity, layered browser automation, and engineering workflow.**

[![CI](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-open-blue)](https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/)
[![Version](https://img.shields.io/badge/version-0.0.1-blue)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-black)](LICENSE)

## Source of truth

The specification is the RouteReady iOS app at tag [`v0.0.1`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.1) of [`dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code).
That tag resolves to commit [`0f6f634876186bf246989ee0448f72d8f867d660`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/commit/0f6f634876186bf246989ee0448f72d8f867d660), released on 2026-12-17.
Use that exact snapshot, not a later commit on the iOS branch, as the specification.

This repository reproduces its behavior with the same copy, rules, configuration contract, and test identifiers, then adds the browser-only parts: Back and Forward, a 320-pixel viewport, keyboard navigation, and Playwright request interception for configuration fixtures.

## Status

**Blocks 0 to 8 are complete; Block 9 release v0.0.1 is prepared and awaiting its tag.**
The repository, TypeScript toolchain, boundary guard, documented decisions, Claude Code workspace, and CI job exist, and the complete domain, data, UI, and composition layers are implemented with 210 unit tests.
The six steps and completion view run end to end through the composition root, and all 15 iOS scenarios plus the browser-only flows pass in Chromium, Firefox, WebKit, and a phone viewport. Focus, keyboard-only completion, 320-pixel, and 200-percent zoom resilience are asserted across all four projects.
The app is live at <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/>. The v0.0.1 tag and GitHub release are the remaining release action.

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
| End-to-end tests | Playwright 1.66.0, Chromium, Firefox, WebKit, and a phone viewport |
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
npx playwright install
npm run test:e2e
```

The browser install is needed once per machine. The suite builds the site, serves it with `vite preview`, and writes the HTML report to `playwright-report/index.html`.

The full local command list, including watching the browser, is in [Test commands](#test-commands).

## Test commands

Run these from the repository root after the one-time `npm ci` and `npx playwright install`.
The normal suite is headless; the watching commands use visible browsers.

| Command | What it does |
|---|---|
| `npm ci` | Installs the exact locked dependencies. |
| `npx playwright install` | Downloads Chromium, Firefox, WebKit, and the phone browser binary once per machine. |
| `npm run verify` | Fast gate: hook self-tests, boundary self-test and check, ESLint, TypeScript, the 210 unit tests, and the production build. |
| `npm run test:unit` | Only the 210 Vitest unit tests. |
| `npm run test:hooks` | Proves every Claude Code hook, including the Bash guard. |
| `npm run lint` | Strict ESLint with every warning treated as a failure. |
| `npm run typecheck` | TypeScript with no emit. |
| `npm run check:boundaries -- --self-test` | Proves the boundary guard detects every rule class. |
| `npm run check:boundaries` | Checks the layer graph, package rules, raw wire identifiers, domain purity, and view-model ownership. |
| `npm run build` | Builds the static site into `dist/`. |
| `npm run test:e2e` | Builds the site, serves it with `vite preview`, and runs all 20 scenarios in all four projects (80 runs), headless. |
| `npm run verify && npm run test:e2e` | The complete local equivalent of the CI gate. |
| `npm run test:e2e -- --project=chromium` | Runs all 20 scenarios in Chromium only. Replace `chromium` with `firefox`, `webkit`, or `phone`. |
| `npm run test:e2e -- --project=chromium tests/e2e/scenarios/OnboardingHappyPath.spec.ts` | Runs one scenario file in one browser. |
| `npm run test:e2e -- --ui --project=chromium` | Opens Playwright UI mode with the test tree, browser view, time travel, DOM snapshots, console, and network. |
| `npm run test:e2e -- --headed --project=chromium --workers=1` | Runs all 20 flows in visible Chromium windows, one at a time. |
| `npm run test:e2e -- --headed --workers=1` | Runs all 80 project runs in visible browser windows, one at a time. |
| `npm run test:e2e -- --headed --project=chromium --workers=1 tests/e2e/scenarios/OnboardingHappyPath.spec.ts` | Watches one file in a visible browser. |
| `npm run test:e2e -- --debug --project=chromium` | Opens the Playwright Inspector, pauses for inspection, and uses a headed browser with one worker. |
| `npm run test:e2e -- --project=chromium --trace on` | Forces a trace for every passing test as well as failures. |
| `npx playwright show-report` | Opens the latest HTML report locally, including any recorded traces, screenshots, and videos. |

The `--` passes the remaining flags to Playwright after the repository's npm script.
The Playwright commands build the site first; the config starts `vite preview` on port 4173.

## Latest Playwright report

Open the latest [CI run](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml), download the `playwright-report` artifact, unzip it, and open `index.html`.
The Pages deployment run uploads the same report as `release-playwright-report`.
For a local report, run `npm run test:e2e` and open `playwright-report/index.html`.

## Status of the verification layers

| Layer | Command | Current state |
|---|---|---|
| Hook self-tests | `npm run test:hooks` | 17 checks, passing |
| Boundary guard | `npm run check:boundaries -- --self-test` then `npm run check:boundaries` | Seven rule classes proved; real tree clear |
| Lint and types | `npm run lint`, `npm run typecheck` | Passing |
| Unit tests | `npm run test:unit` | 210 tests across domain, data, navigation, view models, presentation copy, the session-to-capacity seam, composition, and release notes |
| End-to-end tests | `npm run test:e2e` | 20 scenarios in four projects (80 runs), passing; HTML report and failure artifacts in CI |
| Build | `npm run build` | Passing |

Counts are updated in the same commit as the tests that change them.
The current test pyramid is 210 Vitest unit tests, 20 Playwright scenarios in four projects (80 runs), 17 hook self-checks, and 7 boundary rule classes.

## CI, CD, and releases

The repository has two GitHub Actions workflows:

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes to `main`, pull requests, and manual dispatch.
  Its `verify` job runs the hook and boundary self-tests, ESLint, TypeScript, the unit tests, and the production build.
  Its separate `end-to-end` job installs the three Playwright engines and runs all 20 scenarios in four projects.
  Playwright retries a failed test once in CI only, so a flake is visible in the report.
  The HTML report, traces, screenshots, and videos are uploaded as workflow artifacts whether the run passes or fails.
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on version tags and manual dispatch.
  Its `build` job repeats both gates, uploads the Pages artifact, and cannot publish before they pass.
  Its dependent `deploy` job publishes the site with the GitHub Pages actions.
  A version tag also creates a GitHub release whose notes come from that version's `CHANGELOG.md` section, with relative links rewritten to the tag.
  The build and deploy jobs are separate so the Pages artifact is indexed before `deploy-pages` queries it.
  A failed gate publishes neither the site nor the release.

The workflows have been exercised end to end:

- [CI run `50084097702`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50084097702) passed both jobs for the v0.0.1 release-preparation commit `2740980`, including all 210 unit tests and 80 browser runs.
- [Deploy run `50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119) passed both jobs and published the site.
- The live URL returns HTTP 200: <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/>.

### Release v0.0.1

The release is prepared at version `0.0.1`, with the `[0.0.1]` section in [CHANGELOG.md](CHANGELOG.md).
The tag push is the final release action. Do not tag until CI is green on the exact commit being tagged.

```bash
git push origin main
```

Wait for the CI workflow on that commit to pass:

```bash
gh run list --workflow ci.yml --limit 3
```

```bash
gh run watch <ci-run-id>
```

Then create and push the tag:

```bash
git tag -a v0.0.1 -m "RouteReady for the web 0.0.1"
```

```bash
git push origin v0.0.1
```

The tag reruns both gates, deploys the tagged build, and creates the GitHub release from the `[0.0.1]` section.
To deploy the default branch without a release, dispatch the workflow manually:

```bash
gh workflow run deploy.yml --ref main
```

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
| The v0.0.1 tag and GitHub release have not been published yet | Block 9 final release action |
| No backend, authentication, persistence, analytics, or localization | Deliberately out of scope, with revisit triggers in [docs/PLAN.md](docs/PLAN.md#5-deferred-work) |

## License

[MIT](LICENSE).
