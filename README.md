<div align="center">

# RouteReady for the web

### A documentation-driven Playwright framework, built with a governed AI agent

A one-to-one TypeScript port of the [RouteReady iOS app](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2) at tag `v0.0.2`.<br/>
The iOS documentation is the specification: each of its 19 documented behaviors maps to the tests that prove it here.<br/>
Same rules, same copy, same test identifiers, same configuration files: a second platform and a second test framework against one written spec.

**[Live demo](https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/)** ·
**[Behavior → test map](docs/TESTING.md#2-behavior-coverage)** ·
**[Playwright framework](#the-playwright-framework)** ·
**[AI workflow](#ai-assisted-engineering)** ·
**[iOS specification](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2)**

[![CI](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml)
[![Deploy](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml/badge.svg)](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/deploy.yml)
[![Playwright](https://img.shields.io/badge/Playwright-278%20browser%20runs-2EAD33?logo=playwright&logoColor=white)](#results)
[![iOS specification](https://img.shields.io/badge/iOS%20spec-v0.0.2-blue?logo=apple)](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-agent%20config%20in%20Git-D97757)](#ai-assisted-engineering)
[![Runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](#architecture-and-stack)
[![License](https://img.shields.io/badge/license-MIT-black)](LICENSE)

</div>

<!-- product-map:start, written by product/map.mjs of server-driven-app-contracts -->
> 🌍 **One product on every platform:** [iOS](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code) · [Android](https://github.com/dsprogramming/kotlin-compose-server-driven-onboarding-maestro) · **Web (this repository)** · [macOS](https://github.com/dsprogramming/macos-cpp-appkit-server-driven-onboarding) 🚧 · Windows, Linux and a server 📋<br/>
> **What they share:** [one contract](https://github.com/dsprogramming/server-driven-app-contracts) · [one Appium suite](https://github.com/dsprogramming/appium-multiplatform-e2e) in Java, Kotlin, Python, TypeScript, Ruby and C# · [the Mobile Team Handbook](https://github.com/dsprogramming/mobile-team-handbook)<br/>
> **[See the whole product →](https://github.com/dsprogramming/server-driven-app-contracts#-the-whole-product)**
<!-- product-map:end -->

| Transport | Equipment | Weekly hours | The plan |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/transport.png" width="190" alt="Transport step with Bicycle selected"> | <img src="docs/images/equipment.png" width="190" alt="Equipment step with all four bicycle items confirmed"> | <img src="docs/images/weekly-hours.png" width="190" alt="Weekly availability step with 20 hours entered"> | <img src="docs/images/summary.png" width="190" alt="Delivery plan showing an estimate of 48 stops for a bicycle in the city center"> |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/wide-dark.png">
  <img src="docs/images/wide-light.png" alt="Equipment step in a wide window: the scene and the title on one half, the items and the buttons on the other">
</picture>

## At a glance

- **Documentation first.** 19 behaviors (B1 to B19) from the iOS [`docs/TESTING.md`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.2/docs/TESTING.md), each [traced to the unit tests and Playwright scenarios](docs/TESTING.md#2-behavior-coverage) that prove it; a missing test is an empty cell, not a surprise.
- **Playwright across engines.** 67 end-to-end tests in Chromium, Firefox, WebKit, and a phone viewport: 266 runs on every push, with traces, screenshots, and videos on failure.
- **A layered harness.** Scenarios read like a courier's story; steps hold the vocabulary; pages hold the locators; fixtures inject configuration through `page.route`, never through a test hook in production code.
- **One design, any window.** A [design system](docs/ARCHITECTURE.md) of tokens and native controls, a pure function that plans each screen from its measured size, and a public [design kit](https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/design-kit/) with every component in every state.
- **Exact results.** Every estimate is asserted as a number, with its arithmetic in a comment beside it, against the same production build that is deployed.
- **AI under guardrails.** A Claude Code workspace that lives in Git: agents, skills, commands, and hooks, where every rule the agent must follow is a program with its own test.
- **Delivered.** CI gates every change; a version tag reruns every test, publishes the [live demo](https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/), and creates the GitHub release.

## Contents

- [One specification, three platforms](#one-specification-three-platforms)
- [From documentation to test](#from-documentation-to-test)
- [The Playwright framework](#the-playwright-framework)
- [AI-assisted engineering](#ai-assisted-engineering)
- [Architecture and stack](#architecture-and-stack)
- [Quick start](#quick-start)
- [Results](#results)
- [Reuse the harness in another project](#reuse-the-harness-in-another-project)
- [Documentation](#documentation)
- [Known gaps](#known-gaps)
- [Author](#author)

## One specification, three platforms

RouteReady is a six-step, configuration-driven onboarding flow for independent couriers.
It walks a courier through Welcome, transport, equipment, service area, weekly hours, and a summary, then shows a completion screen with an estimate of weekly delivery stops.

The product was first built for iOS in SwiftUI and UIKit, with Swift unit tests and a UI-test suite.
This repository ports it to the browser in strict TypeScript, with Playwright, and changes nothing about what the product does.

**The source of truth is the iOS release `v0.0.2` as its documentation writes it down**: the behavior contract B1 to B19, the configuration contract, the copy, and the test identifiers.
The web port is built and tested against those documents; a later iOS commit is not part of the specification.
Only the appearance and the layout are newer: they follow design 5.0 at iOS commit [`ee457a2`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/commit/ee457a22bb0d49bc995907800dbf8112efa4bbe0), as [decision D22](docs/PLAN.md#d22--design-source) records.
The same specification also has an [Android port in Kotlin and Jetpack Compose](https://github.com/dsprogramming/kotlin-compose-server-driven-onboarding-maestro).
One [Appium suite](https://github.com/dsprogramming/appium-multiplatform-e2e), written in Java, Kotlin, Python, TypeScript, Ruby and C#, runs the same 16 user journeys on this app, on iOS and on Android.

| Role | Exact reference |
|---|---|
| Specification | [iOS repository at tag `v0.0.2`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2), commit [`928daea`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/commit/928daea36764587d212706dd91d17451ac7dbf2e) |
| Behavior contract | [iOS `docs/TESTING.md` at `v0.0.2`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.2/docs/TESTING.md): behavior IDs, scenarios, and coverage |
| Product and architecture | [iOS `README.md` at `v0.0.2`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/blob/v0.0.2/README.md) |
| Web implementation | This repository at [`v0.1.0`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.1.0) |

What carries over unchanged:

| Contract | iOS | Web |
|---|---|---|
| Behaviors | B1 to B19 | The same IDs with the same meaning |
| Copy | Word for word, including singular and plural | Word for word |
| Test identifiers | Accessibility identifiers such as `onboarding.screen.welcome` | The same strings as `data-testid` |
| Configuration | `flow.json` and `config.json`, contract version 1 | The same files; the test fixtures are the iOS JSON files, unchanged |
| End-to-end scenarios | 16 UI-test scenarios: 15 courier flows and an accessibility audit | All 16 ported, plus browser-only flows; the audit uses axe |

The browser adds only what a browser has: Back and Forward, Back from the completion screen, a reload mid-flow, keyboard-only completion, a 320-pixel viewport, and 200-percent zoom.
Every deliberate difference is a recorded decision in [docs/PLAN.md](docs/PLAN.md), never a silent choice.

## From documentation to test

Every test in this repository starts from a documented behavior, not from the code it checks.

```mermaid
flowchart LR
    spec["iOS v0.0.2<br/>docs/TESTING.md"] -->|"B1 … B19"| table["Web behavior table<br/>docs/TESTING.md"]
    table --> unit["Vitest<br/>rules, mapping, navigation"]
    table --> e2e["Playwright<br/>courier scenarios"]
    unit --> gate["CI gate<br/>verify + end-to-end"]
    e2e --> gate
    gate --> ship["GitHub Pages<br/>and release"]
```

1. **The behavior is written down first.** The iOS documentation names it, for example B8: *changing transport clears equipment readiness*.
2. **The web table keeps its ID and meaning**, and names the unit tests and the Playwright scenario that prove it.
3. **The test asserts the documented outcome exactly**: the estimate's number, the screen reached, the action that stays unavailable.
4. **A behavior with no test is visible** as an empty cell in the table, and the release check compares the table with the iOS one.

Three rows from the [full table](docs/TESTING.md#2-behavior-coverage):

| ID | Documented behavior | Unit coverage | Playwright coverage |
|---|---|---|---|
| B8 | Changing transport clears equipment readiness | Flow transport-change test | Transport-change scenario |
| B10 | The estimate is hours × base stops per hour × transport × area, computed exactly and rounded down once | Exact-decimal and capacity tests, including the `0.29 × 100` floating-point trap | Exact estimates in the happy path, step-rule, and configuration scenarios |
| B13 | Finishing the summary replaces the whole stack with a completion screen that offers no way back | Coordinator completion tests | Completion, browser Back from completion, and Plan another week scenarios |

Where iOS and the browser genuinely differ, the mapping is recorded rather than improvised: iOS accessibility text sizes become WCAG 200-percent zoom and a 320-pixel viewport ([D19](docs/PLAN.md#d19--web-presentation-and-accessibility)), and the iOS debug launch override becomes Playwright request interception ([D17](docs/PLAN.md#d17--configuration-override-for-automation)).

The [`parity-auditor`](.claude/agents/parity-auditor.md) agent and the [`/check-parity`](.claude/commands/check-parity.md) command compare the web table with the iOS one and report every gap.

The method comes from the author's [Mobile Team Handbook](https://github.com/dsprogramming/mobile-team-handbook): a product has one specification that does not belong to any platform, with [acceptance criteria every client is tested against](https://github.com/dsprogramming/mobile-team-handbook/blob/main/docs/analysis/requirements/user-story-and-use-case.md#4-acceptance-criteria), and each client adapts it only where its platform genuinely differs.
For a website, that means [the same scenarios, the same fixtures, and the same test identifiers](https://github.com/dsprogramming/mobile-team-handbook/blob/main/docs/testing/README.md#36-and-the-web), with `page.route` serving the fixtures.
Here the specification was first written down with the iOS release, so its documentation is the reference; the web keeps every behavior and records each adaptation as a decision.

## The Playwright framework

### Layers

```mermaid
flowchart TD
    scenarios["scenarios/<br/>courier stories · no locators"] --> steps["steps/<br/>courier vocabulary · outcome assertions"]
    steps --> pages["pages/<br/>one class per screen · locators by data-testid"]
    base["base/<br/>test.extend fixture · page.route"] --> steps
    fixtures["fixtures/<br/>iOS configuration JSON, unchanged"] --> base
    pages --> site["The production build<br/>served by vite preview"]
```

| Layer | Owns | Does not own |
|---|---|---|
| `scenarios` | A user-visible story and which steps it runs | Selectors, DOM details, raw Playwright setup |
| `steps` | A named courier action or expectation, such as choosing a transport | The browser session or the flow lifecycle |
| `pages` | Stable locators and page-level actions, one class per screen | Assertions about the product outcome |
| `base` | Launching the app, installing configuration through `page.route`, the shared fixture | Product rules |
| `fixtures` | Configuration in the same contract the app consumes | Behavior |

### What a scenario looks like

A scenario reads as what the courier does and what they should see:

```ts
test('builds a plan from Welcome to summary', async ({ onboarding }) => {
  await onboarding.launchTheApp();
  await onboarding.startPlanning();
  await onboarding.chooseTransport(BundledOption.bicycle);
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await onboarding.enterWeeklyHours('20');

  // 20 hours × 2.4 stops per hour × 0.85 for a bicycle × 1.2 in the city center = 48.96, rounded down once.
  await onboarding.expectEstimatedStops(48, AccessibilityID.screen.capacitySummary);
});
```

The `onboarding` fixture is a typed Playwright fixture that hands each test the courier vocabulary:

```ts
export const test = base.extend<OnboardingFixtures>({
  onboarding: async ({ page }, use) => {
    await use(new OnboardingSteps(page));
  },
});
```

A configuration scenario swaps a whole section through request interception, so the fixture goes through the real loading, validation, and fallback pipeline:

```ts
await onboarding.launchTheApp([
  ConfigurationFixture.UnsupportedFlowVersion,
  ConfigurationFixture.NarrowWeeklyHours,
]);
```

The full scenarios live in [`tests/e2e/scenarios`](tests/e2e/scenarios).

### What every scenario proves

- **Exact results, not presence.** The estimate is asserted as a number, with the arithmetic beside it.
- **A disabled action, then the input that enables it**, so a broken control cannot pass as a correctly disabled one.
- **A rejected value, then an accepted one on the same step**, so a field that ignores input cannot pass as one that validates it.
- **The exact screen reached** after Back, Forward, Start over, Plan another week, and completion.
- **Accessibility and resilience:** axe checks WCAG 2.1 AA on every screen, focus moves to each step heading, at 320 pixels and 200-percent zoom there is no horizontal overflow, clipping, or overlap, and the primary action stays reachable.

### Configuration choices

| Setting | Why |
|---|---|
| Production build under `vite preview` | `test:e2e` always builds first, so the suite tests the artifact that ships, never a dev server |
| Four projects | Chromium, Firefox, WebKit, and a Pixel 7 phone viewport |
| `retries: 1` in CI only | A flake is retried once and marked flaky in the report; local runs stay honest |
| `trace: 'on-first-retry'`, screenshots and videos on failure | Every CI failure is diagnosable after the fact |
| `forbidOnly` in CI | A committed `test.only` fails the build |
| No fixed waits | Only auto-waiting assertions, so timing never decides a result |
| Shared test identifiers | Defined once in the app and imported by the tests; elements are never found by display copy |
| No test hook in production code | Configuration fixtures travel through `page.route` and the real loading pipeline ([D17](docs/PLAN.md#d17--configuration-override-for-automation)) |

The complete configuration is [`playwright.config.ts`](playwright.config.ts); the testing guide is [docs/TESTING.md](docs/TESTING.md).

## AI-assisted engineering

This repository was built with Claude Code as a governed teammate, not as an autocomplete.
The agent works inside rules that are written down, enforced by programs, and proven by tests.

**The person decides; the agent works inside the decisions.**
The product decisions D1 to D30 are recorded in [docs/PLAN.md](docs/PLAN.md) before they are implemented.
The agent can read, edit, test, and stage, but it cannot commit, push, or change anything on GitHub: every commit and every GitHub change is made by the person ([D14](docs/PLAN.md#d14--git-control)).

**Rules are programs, not reminders.**
"Do not commit" is at once a written rule, an enforced permission, a hook that inspects the whole command line, and a test that proves the hook still blocks it.

**Finding and fixing are separate.**
Three reviewer agents report without editing; two writer agents write tests.
A finding and its fix are never the same agent's unchecked decision.

| Piece | What it does |
|---|---|
| [`AGENTS.md`](AGENTS.md) | One contract for every agent: specification, layers, commands, and process rules; [`CLAUDE.md`](CLAUDE.md) imports it |
| [4 skills](.claude/skills) | `architecture-rules`, `typescript-testing-style`, `playwright-testing`, `ci-delivery`, loaded only for the task they guide |
| [5 agents](.claude/agents) | `architecture-guard`, `decision-auditor`, and `parity-auditor` review; `unit-test-writer` and `e2e-test-writer` write tests |
| [7 commands](.claude/commands) | `/status`, `/start-block`, `/check-dod`, `/finish-block`, `/check-parity`, `/release-check`, `/fix-review` |
| 3 hooks | A Bash guard refuses commits, pushes, network clients, and secret reads anywhere in a command chain; an edit hook lints changed TypeScript; a stop hook runs the boundary guard |
| 25 hook checks | `npm run test:hooks` drives every hook with the payload Claude Code sends and fails if one stops guarding |
| [Permissions](.claude/settings.json) | Commits, pushes, destructive Git, network clients, and secrets are denied; package installs ask first |

The hooks run only inside Claude Code.
Under another agent or in CI, the npm scripts are the same gates, and `npm run verify` runs the hook tests first.
The shipped site contains no AI model, SDK, or key.

The full design and the reasons behind each piece are in [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md).
The setup follows the [six mechanisms](https://github.com/dsprogramming/mobile-team-handbook/blob/main/docs/ai/README.md#six-mechanisms) of the Mobile Team Handbook's AI chapter (rules, skills, commands, subagents, hooks, and permissions) and its rule that checks must check themselves.

## Architecture and stack

The source mirrors the iOS packages as four layers:

```mermaid
flowchart LR
    main["src/main.ts<br/>start-up only"] --> composition
    composition --> ui
    composition --> data
    composition --> domain
    ui --> domain
    data --> domain
```

| Layer | Owns |
|---|---|
| `domain` | Pure rules: steps, flow, session, validation, exact decimals, capacity, and weekly-hours parsing |
| `data` | DTOs, wire mapping, validation into one definition, loading, and the compiled-in fallback |
| `ui` | Design system, screens, view models, coordinator, and the browser-history adapter |
| `composition` | The only place where concrete pieces are wired together |

The layer graph is executable: `npm run check:boundaries` and ESLint reject an upward import, a package import, a raw wire identifier outside `data`, or a browser global in `domain`, and the guard's self-test proves each rule still fires.
Configuration is loaded and validated as one definition; any failure replaces the whole definition with the built-in one.
The estimate uses a small `BigInt` decimal type, never binary floating point.

| Item | Choice |
|---|---|
| Language | TypeScript 6.0.3, strict, ES modules |
| Runtime | Plain DOM; no framework; zero runtime dependencies |
| Build | Vite 8.4.4 |
| Unit tests | Vitest 5.1.2 |
| End-to-end tests | Playwright 1.66.0 |
| Lint | ESLint 10.17.0 with type-aware typescript-eslint 8.76.0 |
| Node | 24.22.3, pinned in `.nvmrc` |
| Delivery | GitHub Actions, GitHub Pages, GitHub Releases |

Every development dependency has one recorded purpose in [D13](docs/PLAN.md#d13--dependencies).

## Quick start

Requires Node `24.22.3` from [`.nvmrc`](.nvmrc).

```bash
git clone https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright.git
```

```bash
cd typescript-server-driven-onboarding-playwright && npm ci && npx playwright install
```

Run the app at <http://localhost:5173/typescript-server-driven-onboarding-playwright/>:

```bash
npm run dev
```

Run the fast gate: hook and boundary self-tests, lint, types, unit tests, and the build.

```bash
npm run verify
```

Run the browser suite in all four projects, then open the report:

```bash
npm run test:e2e
```

```bash
npx playwright show-report
```

### Watch the tests

| Command | What you see |
|---|---|
| `npm run test:e2e -- --ui --project=chromium` | Playwright UI mode: the test tree, time travel through each action, DOM, console, and network |
| `npm run test:e2e -- --headed --project=chromium --workers=1` | All 67 tests in a visible Chromium window, one at a time |
| `npm run test:e2e -- --debug --project=chromium` | The Playwright Inspector, paused for step-by-step debugging |
| `npm run test:e2e -- --project=chromium --trace on` | A trace for every test, including passing ones |
| `npm run test:e2e -- --project=webkit tests/e2e/scenarios/OnboardingHappyPath.spec.ts` | One scenario file in one browser |

CI runs headless; the HTML report, with its traces, screenshots, and videos, is the CI equivalent of watching the run.

### All scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Vite development server on port `5173` |
| `npm run build` | Static site into `dist/` |
| `npm run preview` | Serve the built site on port `4173` |
| `npm run verify` | Hook self-tests, boundary self-test and check, lint, types, unit tests, build |
| `npm run lint` | Strict ESLint; every warning fails |
| `npm run typecheck` | TypeScript with no emit |
| `npm run test:unit` | The Vitest unit suite |
| `npm run generate:tokens` | Writes `tokens.css` from the design tokens |
| `npm run test:e2e` | Build, serve with `vite preview`, run Playwright |
| `npm run test:hooks` | Prove every Claude Code hook |
| `npm run check:boundaries` | Layer graph, package rules, wire identifiers, domain purity, view-model ownership |

## Results

This is the one place the counts are kept; the [CI badge](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/workflows/ci.yml) shows the live status.

| Layer | Framework | Size | Result at `v0.1.0` |
|---|---|---|---|
| End-to-end flow | Playwright | 70 tests in 13 spec files × 4 projects = **278 runs**; one test needs a report that only Chromium gives | Passing |
| Domain, data, and UI logic | Vitest | **499 tests** | Passing |
| Architecture boundaries | Node script | 10 rule classes, each proven by a self-test | Passing; real tree clear |
| Claude Code hooks | Node script | 25 checks | Passing |
| Production build | Vite | 1 build | Passing |

Release [`v0.1.0`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.1.0) is published only by a tag run that passes every gate.
The CI runs, the deployment history, and the release runbook are in [docs/DELIVERY.md](docs/DELIVERY.md).

Coverage percentage is deliberately not a target ([D12](docs/PLAN.md#d12--testing)): the behavior table is the measure.

## Reuse the harness in another project

The RouteReady app is the worked example; the harness is portable.

| Portable | App-specific |
|---|---|
| `playwright.config.ts` shape: projects, retries, reports, `webServer` | The base URL and Vite base path |
| The scenarios / steps / pages / base / fixtures layers | Page objects and screen names |
| Configuration through `page.route` before navigation | The test identifiers and copy |
| The CI jobs, artifacts, and Pages and release pattern | The configuration contract and product rules |
| No fixed waits; exact, auto-waiting assertions | The build command |

Checklist for a new project:

- [ ] Pin Node in `.nvmrc` and `@playwright/test` as an exact development dependency.
- [ ] Make `test:e2e` build first and serve the production preview from `webServer`.
- [ ] Configure the browser projects, CI-only retries, `forbidOnly`, traces, and the HTML report.
- [ ] Install configuration through `page.route` before the first navigation, so the first document request already sees the fixture.
- [ ] Keep locators in pages, vocabulary in steps, and stories in scenarios.
- [ ] Define test identifiers once, in the app, and import them in the tests.
- [ ] Keep production code free of test hooks.
- [ ] Run the fast gate and the browser matrix as separate CI jobs, and upload the report on every run.

The most common portability failure is coupling a scenario to a selector and then copying the scenario.
Copy the layers, not the selectors.

The working examples are [`ci.yml`](.github/workflows/ci.yml), [`deploy.yml`](.github/workflows/deploy.yml), and the [`playwright-testing`](.claude/skills/playwright-testing/SKILL.md) guide.

## Documentation

| Document | What it answers |
|---|---|
| [docs/TESTING.md](docs/TESTING.md) | Which test proves each behavior B1 to B19, the fixtures, and the commands |
| [docs/PLAN.md](docs/PLAN.md) | Decisions D1 to D30, work blocks, deferred work, and product assumptions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layer graph, runtime flow, browser navigation, and the engineering constitution |
| [docs/CONFIGURATION.md](docs/CONFIGURATION.md) | The flow and product configuration contracts and their web delivery |
| [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md) | How instructions, skills, agents, commands, hooks, permissions, and scripts fit together |
| [docs/DELIVERY.md](docs/DELIVERY.md) | CI, reports, GitHub Pages setup, releases, and troubleshooting |
| [docs/REVIEW-TODO.md](docs/REVIEW-TODO.md) | The review backlog, with acceptance criteria and resolution per finding |
| [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) | What is exposed, who might attack it, and what protects the public site |
| [docs/DEFINITION-OF-DONE.md](docs/DEFINITION-OF-DONE.md) | What has to be true before each block is done |
| [CHANGELOG.md](CHANGELOG.md) | What each version contains |

## Known gaps

The scope is deliberately small; the quality bar is not.
What is not covered is listed here rather than hidden.

| Gap | Disposition |
|---|---|
| No backend, authentication, persistence, analytics, or localization | Out of scope, with revisit triggers in [Deferred work](docs/PLAN.md#5-deferred-work) |
| No visual-regression screenshots | Playwright's `toHaveScreenshot` needs a baseline per browser and operating system; [D13](docs/PLAN.md#d13--dependencies) rejects a snapshot stack for that ownership and update cost, so layout is asserted structurally instead |
| Screen-reader announcements are not asserted | A browser-driven suite cannot hear them reliably; they are reviewed by hand |
| Behavior IDs are not yet Playwright tags | Traceability lives in the behavior table; tags such as `@B10` would let `--grep` run one behavior |
| No automated check of the deployed URL | The suite runs offline against the same `dist/` that is deployed; the live site is checked by hand after a deploy |
| Coverage percentage is not measured | Not a target under [D12](docs/PLAN.md#d12--testing); the behavior table is the measure |

## Author

Built by [@dsprogramming](https://github.com/dsprogramming), who also built the [iOS specification](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2) it ports.
With the [Android port](https://github.com/dsprogramming/kotlin-compose-server-driven-onboarding-maestro), the three repositories are meant to be read together: one documented product, three platforms, and a native test framework on each.

The approach behind all of them is written up in the author's [Mobile Team Handbook](https://github.com/dsprogramming/mobile-team-handbook): one specification shared by every client and adapted only where a platform differs, automated tests for iOS, Android, and the web, and AI-assisted development with checks that check themselves.
This repository puts its testing and AI chapters into practice.

## License

[MIT](LICENSE).
The Nunito font is licensed under the [SIL Open Font License 1.1](public/licenses/Nunito-OFL.txt).
