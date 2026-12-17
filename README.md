<div align="center">

# 🧭 RouteReady for the web

**A one-to-one TypeScript port of the RouteReady iOS onboarding example: six configuration-driven steps, a completion screen, and a weekly-stops estimate, built as a worked example of parity, layered browser automation, and engineering workflow.**

[![CI](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-open-blue)](https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/)
[![Version](https://img.shields.io/badge/version-0.0.1-blue)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1)
[![iOS source](https://img.shields.io/badge/iOS%20source-v0.0.1-blue)](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.1)
[![Tests passing](https://img.shields.io/github/actions/workflow/status/dsprogramming/typescript-server-driven-onboarding-playwright/ci.yml?branch=main&label=tests)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/Vitest-210%20tests-green)](#test-pyramid)
[![Playwright](https://img.shields.io/badge/Playwright-80%20browser%20runs-2EAD33?logo=playwright&logoColor=white)](#test-pyramid)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-24.22.3-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](#application-and-stack)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-agent%20config%20in%20git-D97757)](#ai-workspace)
[![License](https://img.shields.io/badge/license-MIT-black)](LICENSE)

</div>

<!-- TOC -->
## 📑 Contents

- [🎯 What this repository is](#what-this-is)
- [🧭 Source of truth](#source-of-truth)
- [📊 Status](#status)
- [🧱 Architecture](#architecture)
- [📦 Application and stack](#application-and-stack)
- [🚀 Install and run it](#install)
- [🧪 Commands](#commands)
- [👀 Watch the tests](#watch)
- [📈 Results and reports](#results)
- [🧰 Reuse the Playwright harness](#reuse)
- [⚙️ CI, CD, and GitHub Pages](#ci-cd)
- [🏷️ Release](#release)
- [🧮 Test pyramid](#test-pyramid)
- [📚 Documentation](#documentation)
- [🤖 AI-assisted development workspace](#ai-workspace)
- [🗂 Repository structure](#structure)
- [⚠️ What is missing](#what-is-missing)
- [📄 License](#license)
<!-- /TOC -->

<a id="what-this-is"></a>
## 🎯 What this repository is

**This is a learning repository, a reference implementation, and a live demo. It is not a product, a library, or something to ship.**

It exists to make four things visible in one working codebase:

1. **Parity.** A browser app that matches the RouteReady iOS app at tag `v0.0.1`, behavior for behavior, with the same copy, rules, configuration contract, and B1 to B18 test identifiers.
2. **Test automation.** A layered Playwright suite above fast Vitest unit tests, with four browser projects, reports, traces, retries in CI, and executable architecture boundaries.
3. **Engineering workflow.** Recorded decisions, a Definition of Done, step-by-step commits, and an AI-assisted workspace that lives in Git instead of in a chat window.
4. **Delivery.** GitHub Actions that gate every change, publish the static demo, and create a release from a version tag after every test passes.

The app walks a courier through Welcome, transport, equipment, service area, weekly hours, and a summary, then a completion screen, and estimates weekly delivery stops from the transport, equipment, service area, and hours. It never stores a plan.

**Live demo:** <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/>

### What it is not

- No backend, account, authentication, analytics, or persistence.
- No network call other than loading the site's own configuration files.
- No production forecasting or financial promise.
- No runtime dependencies; the shipped app is plain DOM and TypeScript.
- No replacement for the iOS specification: the iOS app stays the source of truth.

**A small scope is not permission for a low standard.** The scope is deliberately short; the quality bar is not.

<a id="source-of-truth"></a>
## 🧭 Source of truth

The specification is the RouteReady iOS app at tag **`v0.0.1`** of [`dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code).

| Role | Exact reference | Notes |
|---|---|---|
| Specification | [iOS repository at `v0.0.1`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.1) | The iOS app, its copy, rules, configuration, and test identifiers |
| Exact snapshot | [commit `0f6f634876186bf246989ee0448f72d8f867d660`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/commit/0f6f634876186bf246989ee0448f72d8f867d660) | The commit that `v0.0.1` resolves to |
| iOS entry point | [`README.md` at `v0.0.1`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.1/README.md) | Product, architecture, and quality expectations |
| iOS test map | [`docs/TESTING.md` at `v0.0.1`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.1/docs/TESTING.md) | Behavior IDs, scenarios, and coverage |
| Web implementation | This repository at `v0.0.1` | The port, its tests, CI/CD, and release |

The tag was released on **2026-12-17**.
Use that exact snapshot, not a later commit on the iOS branch, as the specification.
Later iOS work is outside this port.

The web app reproduces the iOS behavior and adds only the browser-specific parts: Back and Forward, a 320-pixel viewport, keyboard-only completion, and Playwright request interception for configuration fixtures.
Every deliberate difference is recorded in [docs/PLAN.md](docs/PLAN.md), never chosen silently.

The current iOS reference itself is described in its [README](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.1/README.md) and [repository structure](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.1).

<a id="status"></a>
## 📊 Status

**Blocks 0 to 9 are implemented. Release `v0.0.1` is tagged and the GitHub release is published.**

| Area | State |
|---|---|
| Product | Six steps, completion, weekly-stops estimate, configuration fallback |
| [Work blocks](docs/PLAN.md#4-work-blocks) | 0 to 9 implemented |
| Unit tests | 210 Vitest tests, passing |
| Browser tests | 20 Playwright scenarios × 4 projects = 80 runs, passing |
| Latest test result | **All 210 unit tests and 80 browser runs passed** in CI run `50084097702` and the `v0.0.1` tag run; the live `tests passing` badge at the top follows the latest CI run |
| CI | `verify` and `end-to-end` jobs green on `main` |
| [CI run `50084097702`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50084097702) | Both jobs passed on the release-preparation commit |
| Manual Pages deployment | [Run `50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119) passed |
| Tag deployment | [Run `50085488200`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50085488200) passed after the `github-pages` environment allowed `v*` tags |
| Live site | <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/> returns HTTP 200 |
| Release | [`v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1) published on 2026-12-17 |
| Hooks | 17 checks, passing |
| Boundaries | 7 rule classes proved; real tree clear |
| Runtime dependencies | 0 |
| Known gaps | Listed in [What is missing](#what-is-missing), not hidden |

The first tag deployment was rejected because the `github-pages` environment allowed only `main`.
The environment now has both `main` (branch) and `v*` (tag) policies, and the tag run was rerun successfully.
That prerequisite is documented in [First-time GitHub setup](#first-time-github-setup).

<a id="architecture"></a>
## 🧱 Architecture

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

| Layer | Owns |
|---|---|
| `domain` | Pure rules: steps, flow, session, validation, exact decimals, capacity, and weekly-hours parsing |
| `data` | DTOs, wire mapping, validation into a definition, loading, and the compiled-in fallback |
| `ui` | Design system, screens, view models, coordinator, and the history adapter |
| `composition` | The only place where concrete loaders, use cases, screens, and history are wired together |

`npm run check:boundaries` enforces the layer graph, the zero-package rule, raw wire identifiers staying in `data`, and domain purity.
ESLint enforces the same direction with `no-restricted-imports` and `no-restricted-globals`.

The browser-navigation design is owned by the history adapter and coordinator, as [D3](docs/PLAN.md) records.
Configuration is loaded and validated as one definition; any failure replaces the whole definition with the compiled-in fallback.

<a id="application-and-stack"></a>
## 📦 Application and stack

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
| CI/CD | GitHub Actions, GitHub Pages, GitHub Releases |
| Browser reports | Playwright HTML report, traces, screenshots, and videos |

TypeScript 7 is not used yet because the current typescript-eslint release declares support below 6.1; [decision D1](docs/PLAN.md) records that trade-off.

<a id="install"></a>
## 🚀 Install and run it

### Prerequisites

| Requirement | Version or note |
|---|---|
| Node.js | `24.22.3`, pinned in [`.nvmrc`](.nvmrc); the package requires `>=24.22.3 <25` |
| npm | The version bundled with Node |
| Playwright browsers | Installed once with `npx playwright install` |
| Runtime dependencies | None; everything installed is development-only |
| GitHub CLI | Optional; useful for Pages, workflow runs, and releases |

### Step 1 — Get the repository

```bash
git clone git@github.com:dsprogramming/typescript-server-driven-onboarding-playwright.git
cd typescript-server-driven-onboarding-playwright
```

Or use the HTTPS URL from the repository page.

### Step 2 — Install the pinned dependencies

```bash
npm ci
```

`npm ci` installs the exact lockfile, not a fresh range resolution.

### Step 3 — Install the Playwright browsers

```bash
npx playwright install
```

This downloads Chromium, Firefox, WebKit, and the phone browser binary once per machine.
On a fresh Linux runner, use `npx playwright install --with-deps`; CI does that for you.

### Step 4 — Start the app

```bash
npm run dev
```

Open: <http://localhost:5173/typescript-server-driven-onboarding-playwright/>

The repository name is Vite's base path, so changing the GitHub repository name means changing [`vite.config.ts`](vite.config.ts) in the same commit.

### Step 5 — Build and preview the static site

```bash
npm run build
npm run preview
```

Open the printed preview URL, normally <http://localhost:4173/typescript-server-driven-onboarding-playwright/>.
The Playwright suite builds the same `dist/` and serves it with `vite preview` on port `4173`; your `npm run dev` server on `5173` is independent.

### Step 6 — Run the fast gate

```bash
npm run verify
```

`npm run verify` runs, in order:

1. every Claude Code hook self-test against scratch trees;
2. the boundary guard's self-test, then the boundary guard itself;
3. strict ESLint with zero warnings allowed;
4. TypeScript with no emit;
5. the 210 Vitest unit tests;
6. the production build.

### Step 7 — Run the browser suite

```bash
npm run test:e2e
```

The suite builds the site, starts `vite preview`, and runs the 20 Playwright scenarios in Chromium, Firefox, WebKit, and the phone project: **80 runs**.

### Step 8 — Open the report

```bash
npx playwright show-report
```

The HTML report is written to `playwright-report/index.html`.
The browser suite is required after changing a screen, a test identifier, the coordinator, history behavior, or a configuration fixture.

### The full local CI equivalent

```bash
npm run verify && npm run test:e2e
```

Run both before considering a change complete.

<a id="commands"></a>
## 🧪 Commands

All commands run from the repository root.

### Install and run

| Command | What it does |
|---|---|
| `npm ci` | Installs the exact locked dependencies |
| `npx playwright install` | Downloads the browsers once per machine |
| `npx playwright install --with-deps` | Also installs Linux system dependencies; used by CI |
| `npm run dev` | Starts the Vite development server on port `5173` |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site with Vite preview on port `4173` |

### Verification and static quality

| Command | What it does |
|---|---|
| `npm run verify` | Hook self-tests, boundary self-test and check, ESLint, TypeScript, the unit tests, and the build |
| `npm run test:hooks` | Proves every Claude Code hook against real files |
| `npm run check:boundaries -- --self-test` | Proves the boundary guard detects every rule class |
| `npm run check:boundaries` | Checks the layer graph, package rules, raw wire identifiers, domain purity, and view-model ownership |
| `npm run lint` | Strict ESLint; every warning is a failure |
| `npm run typecheck` | TypeScript with no emit |
| `npm run test:unit` | The 210 Vitest unit tests |
| `npm run build` | The production build |

### Browser tests and watching

| Command | What it does |
|---|---|
| `npm run test:e2e` | Builds, serves, and runs all 20 scenarios in all four projects, headless |
| `npm run test:e2e -- --project=chromium` | One browser only; replace `chromium` with `firefox`, `webkit`, or `phone` |
| `npm run test:e2e -- --project=chromium tests/e2e/scenarios/OnboardingHappyPath.spec.ts` | One scenario file in one browser |
| `npm run test:e2e -- --ui --project=chromium` | Playwright UI mode: test tree, browser view, time travel, DOM, console, network |
| `npm run test:e2e -- --headed --project=chromium --workers=1` | All 20 flows in visible Chromium windows, one at a time |
| `npm run test:e2e -- --headed --workers=1` | All 80 project runs in visible browser windows, one at a time |
| `npm run test:e2e -- --headed --project=chromium --workers=1 tests/e2e/scenarios/OnboardingHappyPath.spec.ts` | Watch one scenario file in a visible browser |
| `npm run test:e2e -- --debug --project=chromium` | Playwright Inspector, headed, one worker, pauses for inspection |
| `npm run test:e2e -- --project=chromium --trace on` | Forces a trace for every test, including passing ones |
| `npx playwright show-report` | Opens the latest local HTML report |

The `--` passes the remaining flags to Playwright after the repository's `npm run test:e2e` script.
The `test:e2e` script always builds before starting Playwright, so a test run is never against a stale `dist/`.

The test script itself is:

```json
"test:e2e": "npm run build && playwright test"
```

The CI scripts are the same commands, not copies: `npm run verify` and `npm run test:e2e`.

<a id="watch"></a>
## 👀 Watch the tests

The default Playwright run is headless. CI uses that mode, and the tests are identical no matter which display mode you choose.

### The one command that shows every flow

```bash
npm run test:e2e -- --headed --project=chromium --workers=1
```

This builds the site, opens a visible Chromium window, and runs all 20 courier flows one at a time.
It is the browser equivalent of watching each screen in the iOS simulator.

To watch all 80 runs across all four projects, remove the project filter:

```bash
npm run test:e2e -- --headed --workers=1
```

### Playwright UI mode — the closest to catching every action

```bash
npm run test:e2e -- --ui --project=chromium
```

The UI gives you a test tree, a browser view, time travel through each action, DOM snapshots, console output, and network requests.
Run a scenario from the tree to watch it; there is no need to run the whole suite.

### The Playwright Inspector

```bash
npm run test:e2e -- --debug --project=chromium
```

`--debug` opens the Inspector, runs headed, uses one worker, and pauses so you can inspect the page and step through actions.
It is slower than UI mode and better for debugging one assertion.

### Force a trace

```bash
npm run test:e2e -- --project=chromium --trace on
```

Then inspect the report:

```bash
npx playwright show-report
```

The config records traces on the first retry, screenshots on failure, and videos retained on failure.
`--trace on` overrides that and records every test.

### Why CI shows no browser window

CI runs headless so it can run all four projects in parallel on a Linux runner, with no display server, and upload the report as an artifact.
The report is the CI equivalent of watching the run: it contains the test steps, the browser context, and the recorded artifacts.

<a id="results"></a>
## 📈 Results and reports

### Where the results are

| Where | Artifact or path | How to open it |
|---|---|---|
| Local run | `playwright-report/index.html` | `npx playwright show-report` |
| CI | `playwright-report` workflow artifact | GitHub Actions → the run → Artifacts → download and unzip |
| Pages deployment run | `release-playwright-report` workflow artifact | The same way, from the Deploy workflow run |
| Traces | Inside the HTML report | Open the report and select a failed or traced test |
| Screenshots and videos | `test-results/` and the report | Open the failed test's entry |

The CI workflow uploads the report and failure artifacts **always**, whatever the test result.
The artifacts are kept for 30 days.

### Open the latest CI report from the terminal

```bash
gh run list --workflow ci.yml --limit 3
```

```bash
gh run view <run-id>
```

Download the artifact:

```bash
gh run download <run-id> -n playwright-report
```

Then open the downloaded `index.html`.
The report is not committed and is not published to GitHub Pages.

### What a failed CI run gives you

- The failing test name and the browser project.
- The HTML report with the trace, screenshots, and video where recorded.
- Playwright retries a failed test once in CI; a test that passes on retry is visible as flaky in the report.
- The same test can be rerun locally with `npm run test:e2e -- --project=<name> tests/e2e/scenarios/<file>`.

The latest report is also available from the [CI workflow page](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml).

<a id="reuse"></a>
## 🧰 Reuse the Playwright harness

The RouteReady app is the worked example; the harness is portable.
This section is the manual for installing the same test framework in another project.

### What is portable, and what is app-specific

| Portable | App-specific |
|---|---|
| The `@playwright/test` setup and scripts | The app's base URL and Vite base path |
| `playwright.config.ts` shape: projects, retries, reports, webServer | The screen names and page objects |
| The base fixture and `page.route` configuration strategy | The test identifiers and copy |
| The scenario / steps / pages / fixtures layers | The configuration JSON contract |
| The CI jobs, artifacts, and Pages/release pattern | The product rules and assertions |
| The "no fixed waits, auto-waiting assertions" rule | The build command |

### 1. Install the test runner

In the target project, with the Node version pinned in `.nvmrc`:

```bash
npm install --save-dev --save-exact @playwright/test@1.66.0
npx playwright install
```

Keep Playwright as a development dependency. RouteReady has zero runtime dependencies; the test runner does not belong in the shipped bundle.

### 2. Add the scripts

At minimum, the target project needs a browser-test command that builds first:

```json
"scripts": {
  "build": "your-production-build-command",
  "preview": "your-static-preview-command",
  "test:e2e": "npm run build && playwright test"
}
```

RouteReady's full set is:

```json
{
  "test:unit": "vitest run",
  "test:e2e": "npm run build && playwright test",
  "test:hooks": "node scripts/test-hooks.mjs",
  "verify": "npm run test:hooks && npm run check:boundaries -- --self-test && npm run check:boundaries && npm run lint && npm run typecheck && npm run test:unit && npm run build"
}
```

### 3. Configure Playwright

RouteReady's [playwright.config.ts](playwright.config.ts) shows the complete configuration. The essential choices are:

| Setting | Why |
|---|---|
| `testDir: './tests/e2e'` | Keeps browser tests separate from the unit suite |
| `retries: isCi ? 1 : 0` | CI retries a flaky test once; local runs stay honest |
| `reporter: [['list'], ['html', { open: 'never' }]]` | Terminal output plus a durable HTML report |
| `trace: 'on-first-retry'` | Traces are collected for failures without slowing every green local run |
| `screenshot: 'only-on-failure'` | Keeps artifacts small and useful |
| `video: 'retain-on-failure'` | A failing run is diagnosable after the fact |
| `fullyParallel: true` | The suite uses workers across the four projects |
| `forbidOnly: isCi` | A committed `test.only` fails CI |
| Four projects | Chromium, Firefox, WebKit, and a Pixel 7 phone viewport |
| `webServer` | Serves the built site with `vite preview` on a fixed port and strict port |
| `baseURL` | Derived from the Vite base path; one source of truth for the deployment path |

The target app should start its production preview from `webServer`, and `test:e2e` should build before Playwright starts.
Do not point Playwright at a long-lived dev server and call that the production gate.

The Firefox launch options in RouteReady include a macOS-only workaround for a sandboxed local browser; CI runs Firefox on Linux without it.

### 4. Copy the layers

The harness has five layers:

```text
tests/e2e/
├── base/          app launch, navigation, configuration fixtures, shared test fixtures
├── fixtures/      JSON configuration fixtures and test data
├── pages/         locators and page actions
├── steps/         the user's vocabulary and outcome assertions
└── scenarios/     end-to-end stories and test.describe blocks
```

| Layer | Owns | Should not own |
|---|---|---|
| `scenarios` | A user-visible story and which steps it runs | Selectors, DOM details, raw Playwright setup |
| `steps` | A named user action or assertion, such as choosing a transport | The flow lifecycle and browser session |
| `pages` | Stable locators and page-level actions | Assertions about the product outcome |
| `base` | Launching the app, installing fixtures through `page.route`, and the shared test fixture | Product rules |
| `fixtures` | Configuration data in the same contract the app consumes | Behavior |

Test identifiers are defined once in the app and shared with the page objects.
The production source contains no test hook; configuration fixtures travel through Playwright request interception and the real loading pipeline.

The base fixture installs route overrides before navigation. The sequence matters: the first document request must already see the fixture, otherwise the app can load the real configuration first.

### 5. Add the CI job

The reusable CI shape is:

```yaml
- uses: actions/checkout@v7
- uses: actions/setup-node@v6
  with:
    node-version-file: .nvmrc
    cache: npm
- run: npm ci
- run: npx playwright install --with-deps
- run: npm run test:e2e
- uses: actions/upload-artifact@v7
  if: always()
  with:
    name: playwright-report
    path: |
      playwright-report
      test-results
    if-no-files-found: ignore
```

Run the fast static gate in a separate job so it finishes before the slower browser matrix without waiting for browsers.
The full RouteReady [ci.yml](.github/workflows/ci.yml) and [deploy.yml](.github/workflows/deploy.yml) are the working examples.

### 6. Add the deployment and release gate

The deployment pattern is:

1. A `build` job runs the fast gate, the browser suite, and uploads the Pages artifact.
2. A dependent `deploy` job publishes the artifact with the Pages actions.
3. A version tag also creates a GitHub release from the matching `CHANGELOG.md` section.
4. The `github-pages` environment allows the tag pattern used by releases (`v*`).

The build and deploy jobs are deliberately separate: the artifact must be indexed before `actions/deploy-pages` queries the run.
The full setup, permissions, and troubleshooting are in [CI, CD, and GitHub Pages](#ci-cd).

### 7. Copy checklist

- [ ] Node version pinned in `.nvmrc`.
- [ ] `@playwright/test` installed as a development dependency and pinned.
- [ ] Browsers installed locally with `npx playwright install`.
- [ ] `test:e2e` builds before it runs Playwright.
- [ ] Config uses the production preview, four projects, CI retries, and report artifacts.
- [ ] Base fixture can install configuration through `page.route` before navigation.
- [ ] Pages own locators; steps own user vocabulary and assertions; scenarios own stories.
- [ ] No fixed waits; only auto-waiting assertions.
- [ ] Test identifiers are stable and defined once.
- [ ] Production code has no test hook.
- [ ] CI runs the fast gate and the browser matrix separately.
- [ ] The report and failure artifacts upload on every run.
- [ ] `github-pages` allows the release tag pattern.
- [ ] README test counts are updated with the tests.

The most common portability failure is not Playwright itself; it is coupling a scenario to a selector and then copying the scenario into another project.
Copy the layers, not the selectors.

<a id="ci-cd"></a>
## ⚙️ CI, CD, and GitHub Pages

### The pipeline at a glance

```text
push to main / pull request
        │
        ▼
CI workflow ──▶ verify (fast gate)
        └──────▶ end-to-end (Chromium, Firefox, WebKit, phone)
                        │
                        └── report artifact

tag v* / manual dispatch
        │
        ▼
Deploy workflow ──▶ build (verify + end-to-end + Pages artifact)
                        │
                        ▼
                    deploy (GitHub Pages)
                        │
                        └── tag only: GitHub release from CHANGELOG
```

### The workflows

| Workflow | Trigger | Jobs | Publishes |
|---|---|---|---|
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Push to `main`, pull requests, manual dispatch | `verify`, `end-to-end` | Report artifact only |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | `v*` tags, manual dispatch | `build`, `deploy` | Pages; GitHub release on a tag |

The CI workflow's `verify` job runs `npm run verify`; its `end-to-end` job installs the browsers and runs `npm run test:e2e`.
The deploy workflow's `build` job runs both gates again before it uploads the Pages artifact.
A failed gate stops before any Pages publish or release.

The workflows use the repository's own scripts rather than restating the steps, so a command change stays in one place.
The action versions are pinned in the workflow files; decision [D20](docs/PLAN.md) records the delivery design.

### Permissions and artifacts

- The CI workflow has `contents: read`.
- The deploy workflow has `contents: read`, `pages: write`, and `id-token: write`.
- The deploy job additionally has `contents: write` so a tag can create a GitHub release.
- The Pages deployment uses the `github-pages` environment and its URL.
- The Playwright report is uploaded as `playwright-report` in CI and `release-playwright-report` in the deploy workflow.
- The Pages artifact is uploaded only after both gates pass.

### First-time GitHub setup

These are the repository-level actions a new fork or a new project needs.
They are printed for you to run; the repository cannot configure its own environment protection from inside the tracked files.

Create the repository and push the first commit:

```bash
gh repo create dsprogramming/typescript-server-driven-onboarding-playwright --public
git remote add origin git@github.com:dsprogramming/typescript-server-driven-onboarding-playwright.git
git push -u origin main
```

Enable GitHub Pages with GitHub Actions as the source:

```bash
gh api --method POST repos/dsprogramming/typescript-server-driven-onboarding-playwright/pages -f build_type=workflow
```

Allow the release tag pattern in the `github-pages` environment:

```bash
gh api --method POST repos/dsprogramming/typescript-server-driven-onboarding-playwright/environments/github-pages/deployment-branch-policies -f name='v*' -f type=tag
```

Confirm the policies:

```bash
gh api repos/dsprogramming/typescript-server-driven-onboarding-playwright/environments/github-pages/deployment-branch-policies
```

The current repository has both policies: `main` as a branch and `v*` as a tag.
The tag deployment will fail with `Tag "v..." is not allowed to deploy to github-pages due to environment protection rules` until the tag rule exists.
This was the only setup issue encountered by the first tag run.

Run the first deployment manually:

```bash
gh workflow run deploy.yml --ref main
```

Watch runs and read failures:

```bash
gh run list --workflow deploy.yml --limit 5
```

```bash
gh run watch <run-id>
```

```bash
gh run view <run-id> --log-failed
```

### Why the build and deploy jobs are separate

The first manual deployment showed that `deploy-pages` could query the workflow run's artifact list before the freshly uploaded `github-pages` artifact was visible.
The deployment then reported `Found 0 artifact(s)` even though the upload had succeeded.
Splitting the build and deploy into two jobs gives the artifact time to be indexed and is the pattern GitHub's Pages starter workflow uses.
The first run of the split workflow passed: [run `50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119).

### Current evidence

- CI run [`50084097702`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50084097702): both jobs passed on `2740980`.
- Manual deploy run [`50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119): both jobs passed.
- Tag deploy run [`50085488200`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50085488200): passed after the `v*` tag policy was added.
- The tag run's build job passed `npm run verify` and `npm run test:e2e`: all 210 unit tests and 80 browser runs passed before the site and release were published.
- GitHub release: [`v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1).
- Live site: <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/> returns HTTP 200.

### Troubleshooting

| Symptom | Check or fix |
|---|---|
| Pages URL is 404 | The deploy job failed, Pages is not enabled, or the environment policy rejected the run |
| `Tag "v..." is not allowed` | Add the `v*` tag rule to the `github-pages` environment |
| `No artifacts named "github-pages"` | The build job failed or the artifact was not visible; keep build and deploy separate |
| Release not created | The ref must be a `v*` tag, the `CHANGELOG.md` section must match, and the job needs `contents: write` |
| Browser job fails only in CI | The browser install or Linux dependencies; use `npx playwright install --with-deps` |
| Test is flaky | Check the retry and the trace in the report; fix the test, do not add a fixed wait |
| Release notes are empty | Check `scripts/release-notes.ts` and the `## [x.y.z]` section in `CHANGELOG.md` |

<a id="release"></a>
## 🏷️ Release

**Current release:** [`RouteReady for the web v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1), published on 2026-12-17.

| Release | Tag | Published | Notes |
|---|---|---|---|
| `v0.0.1` | [`v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1) | 2026-12-17 | The release notes come from the `[0.0.1]` section of [CHANGELOG.md](CHANGELOG.md) |

### Release checklist

1. The version in [`package.json`](package.json) and [`package-lock.json`](package-lock.json) matches the release.
2. [`CHANGELOG.md`](CHANGELOG.md) has the matching release section.
3. `npm run verify` passes.
4. `npm run test:e2e` passes in all four projects.
5. CI is green on the exact commit being tagged.
6. A local audit finds no obsolete product names or unrelated concepts.
7. The final diff is reviewed.

### Create a release

Push the exact commit first, then wait for CI on it:

```bash
git push origin main
```

```bash
gh run list --workflow ci.yml --limit 3
```

```bash
gh run watch <ci-run-id>
```

After CI is green, create the annotated tag:

```bash
git tag -a v0.0.1 -m "RouteReady for the web 0.0.1"
```

Push the tag:

```bash
git push origin v0.0.1
```

The tag triggers `deploy.yml`, which reruns both gates, deploys the tagged site, and creates the GitHub release from the matching changelog section.
Relative links in that section are rewritten to the tag so the release notes point at the exact version.

To deploy the default branch without creating a release:

```bash
gh workflow run deploy.yml --ref main
```

To verify the release after it is created:

```bash
gh release view v0.0.1
```

The release-notes helper has 5 unit tests in [`tests/unit/scripts/ReleaseNotes.test.ts`](tests/unit/scripts/ReleaseNotes.test.ts).
The release check is also recorded in [`.claude/commands/release-check.md`](.claude/commands/release-check.md).

<a id="test-pyramid"></a>
## 🧮 Test pyramid

**Latest result: all 210 unit tests and all 80 browser runs passed.**
The live `tests passing` badge at the top is the current CI status; the [CI workflow page](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml) shows the latest run.

| Layer | Framework | Where | Command | Current size | Latest result |
|---|---|---|---|---|---|
| Domain, data, and UI logic | Vitest | `tests/unit` | `npm run test:unit` | 210 tests | Passing |
| End-to-end flow | Playwright | `tests/e2e` | `npm run test:e2e` | 20 scenarios × 4 projects = 80 runs | Passing |
| Architecture boundaries | Node script | `scripts/check-boundaries.mjs` | `npm run check:boundaries` | 7 rule classes | Self-test passed; real tree clear |
| Claude Code hooks | Node script | `scripts/test-hooks.mjs` | `npm run test:hooks` | 17 checks | Passing |
| Production build | Vite | `src` | `npm run build` | 1 build | Passing |

The unit suite covers the pure rules, mapping, loading, navigation, view models, copy, composition, and release notes.
The browser suite covers the 15 iOS scenarios plus browser-only flows: Back and Forward, Back from completion, reload, keyboard-only completion, 320-pixel, and 200-percent zoom.
Every behavior keeps its iOS ID; the [B1 to B18 table](docs/TESTING.md#2-behavior-coverage) names the unit and browser tests that prove it.

Coverage percentage is not a target; [decision D12](docs/PLAN.md) records that choice.
The behavior table is the measure, and a gap is visible as an empty cell.

<a id="documentation"></a>
## 📚 Documentation

| Document | What it answers |
|---|---|
| [README.md](README.md) | Entry point: what this proves, status, stack, commands, CI/CD, release, and known gaps |
| [CHANGELOG.md](CHANGELOG.md) | What each version contains |
| [docs/README.md](docs/README.md) | Which document answers which question |
| [docs/PLAN.md](docs/PLAN.md) | Decisions D1 to D20, the behavior contract, work blocks, deferred work, and assumptions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layer graph, runtime flow, browser navigation, and the engineering constitution |
| [docs/CONFIGURATION.md](docs/CONFIGURATION.md) | Flow and product configuration contracts and their web delivery |
| [docs/TESTING.md](docs/TESTING.md) | Test layers, B1 to B18, fixtures, and commands |
| [docs/DEFINITION-OF-DONE.md](docs/DEFINITION-OF-DONE.md) | What has to be true before each block is done |
| [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md) | How instructions, skills, agents, commands, hooks, permissions, and scripts fit together |

<a id="ai-workspace"></a>
## 🤖 AI-assisted development workspace

The repository keeps its agent instructions in Git, not in a chat window.

| Piece | Count | What it does |
|---|---|---|
| Project instructions | 1 | [`AGENTS.md`](AGENTS.md), imported by [`CLAUDE.md`](CLAUDE.md) |
| [Skills](.claude/skills) | 4 | `architecture-rules`, `typescript-testing-style`, `playwright-testing`, `ci-delivery` |
| [Agents](.claude/agents) | 5 | `architecture-guard`, `decision-auditor`, `parity-auditor` report without editing; `unit-test-writer` and `e2e-test-writer` write tests |
| [Commands](.claude/commands) | 6 | `/status`, `/start-block`, `/check-dod`, `/finish-block`, `/check-parity`, `/release-check` |
| Hooks | 3 | The Bash guard refuses forbidden commands anywhere in a chain; the edit hook lints changed TypeScript; the stop hook runs the boundary guard |
| Hook tests | 17 checks | `npm run test:hooks` proves every hook against real files |
| [Permissions](.claude/settings.json) | 1 | Commits, pushes, destructive Git, network clients, web fetches, and secrets are denied; package installs ask first |

The hooks and permissions run only inside Claude Code.
Under another agent or in CI, the npm scripts are the same checks; run `npm run verify` yourself.

The [AI workflow document](docs/AI-WORKFLOW.md) explains the shape and why each piece exists.

<a id="structure"></a>
## 🗂 Repository structure

```text
.
├── .claude/                    skills, agents, commands, hooks, settings
├── .github/workflows/          ci.yml and deploy.yml
├── docs/                       decisions, architecture, configuration, testing, DoD, AI workflow
├── public/                     flow.json, config.json, favicon
├── scripts/                    boundary guard, hook tests, release notes
├── src/
│   ├── composition/            the only concrete assembly point
│   ├── data/                   DTOs, mapping, loading, fallback
│   ├── domain/                 pure rules, exact decimal arithmetic
│   ├── ui/                     design system, screens, view models, history
│   └── main.ts                 start-up only
├── tests/
│   ├── unit/                   Vitest
│   └── e2e/
│       ├── base/               launch, navigation, configuration fixtures
│       ├── fixtures/           configuration JSON fixtures
│       ├── pages/              locators and page actions
│       ├── steps/              user vocabulary and assertions
│       └── scenarios/          end-to-end stories
├── playwright.config.ts        four projects, preview server, retries, reports
├── vite.config.ts              build and base path
├── package.json                scripts and the pinned toolchain
├── CHANGELOG.md                release history
└── README.md                   this manual
```

The source mirrors the iOS packages as four layers, and the tests mirror the source: fast unit tests at the boundaries, browser scenarios at the product behavior.
The browser layers keep selectors in pages, vocabulary in steps, and stories in scenarios.

<a id="what-is-missing"></a>
## ⚠️ What is missing

This section stays honest at every block.

| Gap | Disposition |
|---|---|
| No backend, authentication, persistence, analytics, or localization | Deliberately out of scope, with revisit triggers in [Deferred work](docs/PLAN.md#5-deferred-work) |
| Coverage percentage is not measured | Not a target; [D12](docs/PLAN.md) makes behavior at boundaries the measure |
| No visual-regression snapshots | Would add a dependency excluded by [D13](docs/PLAN.md); component appearance is covered through browser assertions |
| No automated smoke test of the deployed Pages URL | The live site and release are verified manually; a request to the public URL would require network access outside the test suite |
| Screen-reader announcements are not asserted | Accessibility structure, focus, keyboard completion, 320-pixel, and 200-percent zoom are asserted; announcements need manual review |
| No production forecasting, payments, or accounts | Out of scope for a learning repository |

The v0.0.1 tag and GitHub release are **not** gaps: they exist and are linked above.

<a id="license"></a>
## 📄 License

[MIT](LICENSE).
