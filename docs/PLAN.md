# Plan and recorded decisions

This document records the current design so future changes do not silently replace earlier trade-offs.

The iOS app at tag `v0.0.2` is the behavioral specification.
Most decisions below are the web counterpart of an iOS decision, with the differences called out where the browser needs a different answer.

## 1. Decisions

### D1 — Platform and language

Use TypeScript in strict mode, ES modules, the DOM, and no application framework.
Node is pinned to 24.22.3 in `.nvmrc`, `package-lock.json` is committed, and CI installs with `npm ci`.
The build target is a static site; there is no server runtime.

TypeScript is pinned to 6.0.3 even though 7.0.2 is published, because `typescript-eslint` 8.76.0 declares TypeScript below 6.1 and the repository wants strict type-aware linting rather than an untyped exception.
Revisit the pin when `typescript-eslint` supports TypeScript 7.

Rejected alternatives: a framework such as React (a runtime dependency and a second source of navigation state), and JavaScript with JSDoc types (weaker guarantees where the port's value is behavioral exactness).

### D2 — Source layers

Mirror the iOS packages as four source layers: `domain`, `data`, `ui`, and `composition`, with `src/main.ts` as start-up only.

The rules are enforced twice where they overlap:

- `scripts/check-boundaries.mjs` resolves each import and checks the target layer, disallows every package import from source, rejects raw wire identifiers outside `data`, and rejects DOM or Node globals in `domain`.
- ESLint's `no-restricted-imports` and `no-restricted-globals` catch layer direction and domain globals during editing.

The boundary guard has a self-test, so a guard that stops detecting a class fails verification.

Rejected alternatives: one flat `src/` folder (the dependency direction stops being visible), and a workspace of npm packages (too much ceremony for a single deployable site; the iOS packages were justified by six production targets, not by build tooling).

### D3 — Browser history navigation

The flow lives in memory; the browser's History API mirrors the visible step.
Every history entry carries only navigation metadata:

```text
{ app: "routeready", run: <run token>, index: <step index>, screen: <screen identity>, completed: <boolean> }
```

Answers are never stored in history or URL state.
A run token is unique per page load and per run, so a reload cannot match an old run's entries.

Navigation rules:

- The loading screen is shown without creating a route. After the definition loads, the coordinator replaces the current entry with Welcome, stamped with a new run id.
- On the Welcome step, finishing a step pushes the next entry with `history.pushState` and the next index.
- `popstate` is the browser's Back or Forward. An entry from the current run with an index below the cursor rewinds the flow and keeps every answer; an index above the cursor moves forward to that already-visited step. A new push after going back discards the forward entries, as the browser normally does.
- A screen callback carries a screen identity. Only the callback from the currently active screen can finish a step or request navigation.
- Finishing the summary uses `replaceState` to replace the summary entry with the completion screen and mark the run completed. While completed, every `popstate` for that run is inert: the browser pointer may move through earlier entries, but the screen stays on completion and the steps cannot be re-entered. Back is therefore inert for the app, not removed from the browser.
- Start over goes back to the root entry of the current run (`history.go(-index)`), which rewinds the flow and keeps every answer. The browser's forward entries remain, so Forward can review visited steps with their answers until the courier commits a new one.
- Plan another week discards the session, creates a new run id, and pushes Welcome as a fresh entry, which discards the forward entries. Entries from the old run are inert.
- A reload creates a new run and replaces the current entry with Welcome, so a reload starts over with no answers even if the URL and history survive. Old-run entries are inert.
- An entry with no app state or a different run id is ignored and never changes the visible screen.

The history adapter is the web counterpart of the iOS `UINavigationController` adapter: the coordinator owns the flow and the navigation seam, while the adapter owns `pushState`, `replaceState`, `go`, and the `popstate` subscription.
The seam reports the state now on top, including its index, so a system Back and a requested Back converge on one rewind path.

Browser history keeps only metadata, not the old screen objects the way a UIKit stack does. The coordinator therefore rebuilds the screen for the shown step and hands it to a separate screen presenter. That presenter seam keeps the coordinator's tests free of the DOM.

Rejected alternatives: one URL path or hash per step (reload would resume instead of restarting and needs server redirects); answers in `history.state` (reload must discard them, and navigation state should not carry user input); trying to clear history (the browser does not allow it); intercepting every Back by immediately re-pushing the current state (that removes the browser's own Back semantics and breaks leaving the app).

### D4 — Domain-centered dependency direction

Keep `domain` independent of the browser and of external representation.
`data` maps server-shaped values into typed domain values, while `ui` consumes only domain values and UI infrastructure.
`composition` is the only place that knows every concrete type.

### D5 — Configuration-driven flow

Configuration may order the supported middle steps, but the client validates unique step IDs, one instance of every supported kind, lifecycle positions, and the `requires`/`produces` contracts before execution.

### D6 — Atomic definition loading

Fetch and map `flow.json` and `config.json`, then publish one `OnboardingDefinition`.
Any failure replaces both sections with one compiled-in fallback definition.
The fallback is compiled TypeScript, so a missing resource cannot make fallback unavailable.

### D7 — Typed option identity

Wire strings are external IDs only. `data` maps them to closed domain values.
Unknown transport and service-area identifiers are ignored; a selection step left with no recognized options is dropped with a warning.
An unrecognized equipment identifier fails mapping, because ignoring it would silently remove a requirement the courier must confirm.
Two wire identifiers that collapse onto the same domain key fail mapping instead of overwriting an entry.
Raw wire identifiers stay inside `data`.

The domain uses its own namespaced identifiers, such as `transport.car`, so the raw-wire guard can be literal: the wire spelling appears only in `data`.

### D8 — Transport-specific equipment

Equipment readiness requires a selected transport.
Every configured transport has a non-empty list of unique items.
The readiness value can only be created when every configured item for that transport is confirmed.
Changing transport clears the existing readiness.

### D9 — Capacity estimate and exact decimals

Calculate:

```text
weekly hours × base stops per hour × transport multiplier × area multiplier
```

using an exact finite decimal type, then round down once to a whole number of stops.

The decimal type is a small module written here: a signed `BigInt` coefficient and a base-10 scale, with exact multiplication and one floor operation.
Binary floating point is never used for hours, rates, multipliers, or the estimate.
The implementation lives in `src/domain/decimal/Decimal.ts`.

Configuration numbers are read from their JSON tokens without passing through `number`, so the shared JSON contract itself is the source of the decimal value.
The weekly-hours parser turns the courier's text, with a point or a comma, directly into the same decimal type.

The unit suite includes at least one case whose exact result is a whole number but whose binary floating-point result lands just below it, so a plain `Math.floor` implementation fails.

Rejected alternatives: `number` with an epsilon (a guess where the contract can be exact), a decimal library (a runtime dependency for a small amount of code), and coefficients as strings (that changes the iOS contract).

### D10 — Async ownership and stale work

The coordinator protects configuration loading and screen callbacks with identities.
A superseded load, a repeated callback, a callback from a screen left behind, or a stale history event cannot replace the current state.
Stopping the coordinator cancels in-flight work, disarms the completion screen, and detaches history listeners.

### D11 — Data source scope

Load two static files, served by the same site, through a resource-loading seam.
There is no backend, authentication, persistence, or analytics.
HTTP, caching, retries, and remote configuration wait for a real remote contract and its own decision.

### D12 — Testing

Use Vitest for unit tests and Playwright for end-to-end tests.
Prioritize flow dependencies, invalid configuration, fallback atomicity, parsing boundaries, exact capacity, browser-history behavior, stale callbacks, view-model completion, and composition assembly.

Coverage percentage is not a target.
The behavior table in [TESTING.md](TESTING.md#2-behavior-coverage) maps B1 to B19 to the tests that prove them.
The boundary guard and every hook have self-tests that run in verification.

### D13 — Dependencies

Keep runtime dependencies at zero.
The development dependencies are exact-pinned and each has one purpose:

| Package | Why it is here |
|---|---|
| `typescript` | Strict type checking and the compiler API used by the boundary guard |
| `vite` | Development server and static production build |
| `vitest` | Unit test runner |
| `@playwright/test` | End-to-end runner, fixtures, traces, and reports |
| `@axe-core/playwright` | WCAG 2.1 AA accessibility audit of every screen in the Playwright suite (D21) |
| `eslint` and `@eslint/js` | Linting and the base recommended rules |
| `typescript-eslint` | Type-aware TypeScript rules |
| `globals` | Browser and Node global names for ESLint |
| `@types/node` | Types for Node APIs in configuration and tests |

Playwright's browsers are downloaded separately in CI; they are not package dependencies baked into the site.

No formatter, DOM emulation such as jsdom, or coverage provider is added without a recorded decision; the accessibility scanner is the recorded exception, D21.
Unit tests use fakes for the navigation seam and do not need a DOM; the browser itself is tested by Playwright.

Rejected alternatives: a component framework, a utility library, a BDD layer, and a snapshot-testing stack, each of which would add ownership and update cost for behavior this small scope does not need.

### D14 — Git control

AI tooling may inspect and stage changes but never commits or pushes.
It prints a ready-to-paste command with a single ANSI-C quoted `-m` and no AI attribution.
Changes on GitHub, including repository creation, workflow dispatch setup, Pages enablement, and pull requests, are printed one command at a time for the person.

### D15 — End-to-end automation

Drive the six-step flow through Playwright in Chromium, Firefox, and WebKit.
The suite keeps the iOS layering: scenarios in the courier's vocabulary, steps holding that vocabulary, pages holding locators, and a base fixture that launches the app.
A scenario contains no locator.

Elements are found by the shared structural test identifiers, not by copy.
Tests assert exact estimates with the arithmetic in a comment, an unavailable action followed by the input that enables it, and a rejected value followed by an accepted one.
No fixed waits are used; assertions rely on Playwright's auto-waiting.

Configuration fixtures are served through `page.route` (D17).
The web-only coverage adds browser Back and Forward, Back from completion, a reload mid-flow, a 320-pixel viewport, 200-percent zoom, and a keyboard-only run.

Reports are the HTML report, traces on first retry, and screenshots and videos on failure, uploaded by CI.
Playwright retries a failed test once in CI only.
The end-to-end suite is a separate command from the fast verification gate, as the iOS UI suite is separate from `Scripts/verify.sh`.

### D16 — Completion screen

Finishing the summary replaces the whole navigation stack with a completion screen that restates the estimate and offers only Plan another week.
The completion screen is not a configurable step.
In the browser, "replace the stack" means the history semantics of D3: replace the summary entry, and keep completion immune to Back for the completed run.

Plan another week restarts the loaded flow with no answers and a new run id.
Start over from the summary is a review from the top with every answer kept.
Nothing is persisted, and the screen says so.

### D17 — Configuration override for automation

The web counterpart of iOS decision D17.
Playwright intercepts the requests for `flow.json` and `config.json` and serves either section from fixtures under `tests/e2e/fixtures/`.
The fixture text then passes through the same parsing, mapping, validation, and atomic fallback as the deployed files, so a fixture can exercise a rule but never bypass one.

The production source therefore contains no test hook, no debug branch, and no override environment variable.

Rejected alternatives: a debug-only query parameter (production code would carry a test hook), editing the deployed files (it would weaken the artifact under test), and a separate test build (it would test a different binary from the one that ships).

### D18 — Agent guardrails are programs with tests

A rule an agent must follow is enforced by a permission, a script, or a hook wherever it can be, and every hook has a self-test that `npm run verify` runs.

The hooks are Node programs, which keeps the repository on one toolchain:

- `guard-bash.mjs` reads the whole command line and refuses commits, pushes, history rewrites, skipped hooks, network clients and network one-liners, secret reads, GitHub writes, package publication, and privilege escalation wherever they appear in a chain or behind a wrapper.
- It returns an `ask` decision for package-manager installs, updates, registry queries, and runners, so the person approves each download instead of a prefix rule silently allowing it.
- `lint-changed-file.mjs` autocorrects and strictly lints the edited TypeScript file and reports missing ESLint dependencies rather than passing silently.
- `check-boundaries-on-stop.mjs` runs the cross-file boundary guard before a task stops.

`npm run test:hooks` drives each hook with the payload Claude Code sends, against scratch trees whose outcome is known, using a real ESLint run for the lint hook.
The hooks only run inside Claude Code; under any other agent or in CI, the npm scripts and the workflow enforce the same gates.

Rejected alternatives: relying on permissions alone (prefix rules miss chains and wrappers), a hook without a test (a silent failure is worse than no hook), and claiming the hooks are a sandbox (they are defence in depth for a cooperative agent).

### D19 — Web presentation and accessibility

The layout, hierarchy, copy, and spacing should feel like the iOS app, but the web does not imitate UIKit chrome.
Controls are native HTML elements with semantic labels, visible focus, and the browser's own keyboard behavior.
Each control carries an explicit tab index and radio groups keep one tab stop, so Safari's default Tab policy cannot skip buttons or choice rows.

The iOS large-text behavior B15 becomes the two WCAG checks the port was asked for: the flow stays usable at 200-percent browser zoom and at a 320-pixel-wide viewport.
The zoom test emulates a 1280x720 window at 200 percent with a 640x360 CSS viewport at double device scale.
Every screen scrolls instead of compressing, keeps its action reachable, and moves focus to the step heading after navigation.
A courier can complete the whole flow with the keyboard alone.

Copy is still word for word, including singular and plural forms.
The estimate remains a planning figure, not a promise of orders or earnings.

Rejected alternatives: fixed pixel layouts (they fail zoom and small screens), custom controls that reimplement keyboard behavior (they lose native accessibility), and visual imitation of iOS controls (it would add complexity without adding parity of behavior).

### D20 — Continuous integration and delivery

Follow the iOS CI pattern: workflows call the repository's own npm scripts rather than restating their steps, so a green CI run means what a green local run means.

- `ci.yml` runs on every push to `main`, every pull request, and `workflow_dispatch`. It installs from the lockfile, runs `npm run verify`, runs `npm run test:e2e` against the built site served by `vite preview`, and uploads the browser report whatever the result.
- The workflow uploads the Playwright report, traces, screenshots, and videos as artifacts whatever the result.
- `deploy.yml`, added in Block 8, runs on a version tag and on manual dispatch, repeats the gate, and publishes the built site with the GitHub Pages actions only after the gate passes. Its build and deploy jobs are separate so the Pages artifact is indexed before the deploy action queries it. A tag also gets a GitHub release whose notes come from that version's section of `CHANGELOG.md`; a failed gate publishes nothing.
- The `github-pages` environment must allow the release tag pattern (`v*`) as well as `main`; that is repository environment protection, not a workflow change. The first tag deployment was blocked until the tag policy was added.
- Actions are pinned to the full commit SHA of each major release, with the major in a comment: the six pins cover `actions/checkout@v7`, `actions/setup-node@v6`, `actions/upload-artifact@v7`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, and `actions/deploy-pages@v5`.
  `.github/dependabot.yml` asks Dependabot for weekly `github-actions` and npm updates, grouping the development dependencies into one npm pull request.
- Node comes from `.nvmrc`. Vite's `base` matches the proposed repository name, `typescript-server-driven-onboarding-playwright`.
- Playwright retries a failed test once in CI only, so a flake is visible in the report.
- The README carries the live demo link and the CI and Pages badges; [DELIVERY.md](DELIVERY.md) says how to open the latest report and operate the pipeline.

Rejected alternatives: restating every step in YAML (CI and the scripts can drift), deploying before the tests pass, and a hosting provider that needs credentials a reviewer cannot see.

### D21 — Accessibility scanner as a test-only dependency

Add `@axe-core/playwright` as an exact-pinned development dependency for the Playwright suite.
Only tests import it; the Vite build does not include it, so the zero runtime dependency rule in D13 still holds.
A scenario walks the six steps and the completion screen, runs `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()` at every screen, and requires an empty `violations` list in Chromium, Firefox, WebKit, and the phone project.
The audit joins the focus, keyboard-only, zoom, and 320-pixel checks; it does not replace the manual screen-reader review.
It adds no web-only behavior ID: iOS `v0.0.2` names its own accessibility audit B19, and this scan is the web evidence for that row.

Rejected alternative: no scanner, which would leave contrast, name, role, and landmark regressions to a person.

## 2. Configuration contract

The iOS `flow.json` and `config.json` are the contract at version 1.
The web ships the same two files under `public/` and loads them at start-up, as [CONFIGURATION.md](CONFIGURATION.md) records.
Tests substitute sections through Playwright request interception, never through production code.

## 3. Test strategy

| Risk | Primary verification |
|---|---|
| Invalid step ordering or missing prerequisites | `OnboardingFlowValidator` unit scenarios |
| Stale equipment after transport changes | `OnboardingFlow` session tests |
| Partial or locale-specific numeric input | `WeeklyHoursParser` parameterized tests |
| Incomplete multipliers or equipment requirements | Domain construction and mapper tests |
| Binary floating-point error in the estimate | Exact decimal tests, including a known `number` trap |
| Corrupt or mismatched resources | Atomic fallback tests |
| Stale loads and callbacks from screens the user left | Coordinator tests through a fake history seam |
| Back, Forward, reload, completion, and Plan another week | History adapter tests plus Playwright scenarios |
| Incorrect concrete assembly | Composition tests |
| A finished plan that leaves the courier on a dead screen, or a new plan that inherits old answers | Completion unit tests and Playwright scenarios |
| A configuration rule enforced in unit tests but not on screen | Fixture scenarios through `page.route` |
| A flow that passes unit tests but breaks for a courier | Layered Playwright suite |
| Zoom, a 320-pixel viewport, focus, and keyboard only | Playwright accessibility scenarios |
| Contrast, names, roles, and landmarks regress | Axe WCAG 2.1 AA audit of every screen in the Playwright suite |
| An agent guardrail that stopped guarding | Hook self-tests in `npm run verify` |

Coverage percentage is not a target; behavior at architectural and product boundaries is.

## 4. Work blocks

| Block | Scope | Status |
|---|---|---|
| 0 | Repository, toolchain, boundary guard, Claude workspace, decisions, documentation, CI for the fast gate | Implemented |
| 1 | Domain: steps, session, flow, validation, decimals, capacity, weekly-hours parsing | Implemented |
| 2 | Data: DTOs, lossless JSON numbers, mapping, validation, loading, built-in fallback, iOS resources | Implemented |
| 3 | Navigation seam, history adapter, coordinator, stale-callback protection, completion | Implemented |
| 4 | Design system and the six screens, with view models | Implemented |
| 5 | Playwright foundation: config, base fixture, pages, steps, the happy path in three browsers, CI matrix | Implemented |
| 6 | All 15 ported scenarios, web-only scenarios, and configuration fixtures through `page.route` | Implemented |
| 7 | Accessibility and resilience: 200-percent zoom, 320-pixel viewport, keyboard, focus | Implemented |
| 8 | GitHub Pages deployment on tags and manual dispatch | Implemented |
| 9 | Documentation pass, README with demo and report links, CHANGELOG, release check | Implemented |

## 5. Deferred work

| ID | Deferred item | Revisit trigger |
|---|---|---|
| TD1 | HTTP configuration source | A versioned server endpoint and ownership policy exist |
| TD2 | Caching and offline expiry | Remote configuration is introduced |
| TD3 | Localization and a string catalog | A second supported locale or copy-management workflow exists |
| TD4 | Analytics | Events, consent, and data-retention requirements are defined |
| TD6 | Production forecasting | Historical operational data and an accuracy target exist |

TD5 was end-to-end UI automation in the iOS repository and is implemented here as part of the port, not deferred.
IDs are not reused, so a reviewer can line this table up with the iOS one.

## 6. Product assumptions

| ID | Working assumption |
|---|---|
| P1 | Weekly availability means actively accepting and completing deliveries, not total logged-in time |
| P2 | A stop is one completed pickup or drop-off location used only for planning |
| P3 | Every configured equipment item must be confirmed before continuing |
| P4 | The service-area choice represents the expected majority of weekly work |
| P5 | The capacity estimate is informative and does not promise available orders or earnings |
