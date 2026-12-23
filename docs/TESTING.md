# Testing

This document says what RouteReady for the web tests, where each test lives, and how to run it.
Its center is the [behavior table](#2-behavior-coverage): every product rule keeps its iOS ID and names the web tests that prove it, so a gap is visible as an empty cell rather than discovered by a courier.

Coverage percentage is not a target, as decision [D12](PLAN.md#d12--testing) records.
Behavior at architectural and product boundaries is.

## 1. Layers

| Layer | Framework | Where | How it runs | Current size |
|---|---|---|---|---|
| Domain, data, and UI logic | Vitest | `tests/unit` | `npm run test:unit`, in Node | 499 tests; domain, data, navigation, view models, design tokens, font, and artwork, screen plan, presentation copy, the capacity-input seam, composition, and release notes |
| End-to-end flow | Playwright | `tests/e2e` | `npm run test:e2e`, which builds first | 70 tests in 13 spec files, in 4 projects (278 runs, because only Chromium reports layout shifts): 21 of the flow, 12 of the screen scaffold, 4 of the first paint, 10 of the audit and the focus in five windows, 3 of the step transition, and 20 of the design kit |
| Architecture boundaries | Node script | `scripts/check-boundaries.mjs` | `npm run check:boundaries`, with `--self-test` | 10 rule classes |
| Claude Code hooks | Node script | `scripts/test-hooks.mjs` | `npm run test:hooks`, first in `npm run verify` | 25 checks |

`npm run verify` runs the hook and boundary self-tests, the boundary check, lint, types, unit tests, and the production build.
The Playwright suite is a separate command because it costs minutes, as the iOS UI suite is separate from `Scripts/verify.sh`.
It is required before a block is called complete once it exists, and after changing a screen, an identifier, the coordinator, history behavior, or a configuration fixture.

The iOS specification has 70 Swift Testing tests and 16 end-to-end scenarios.
This port aims for the same behavior coverage, not the same file count.
All 16 iOS scenarios are ported; the accessibility audit runs axe instead of XCUITest's audit.
The iOS large-text walkthrough maps to the two browser-size walkthroughs, as D19 records.
The suite adds browser Back and Forward, Back from completion, reload, keyboard-only completion, and an axe WCAG 2.1 AA audit of every screen.

## 2. Behavior coverage

IDs are stable: a behavior that changes keeps its ID, and a retired one is not reused.
The web rows keep the iOS meaning exactly; the differences are recorded in D3, D17, and D19.
The table is filled as each block lands, and a comparison is part of the release check.

| ID | Behavior | Web unit coverage | Web end-to-end coverage | Block |
|---|---|---|---|---|
| B1 | A loading screen shows at once; the loaded flow then starts at Welcome | Configuration loading and coordinator loading tests | Every scenario starts here | 3, 4 |
| B2 | Configuration may reorder the middle steps | Flow mapping and validation tests | Reorder scenario through `page.route` | 1, 2, 6 |
| B3 | A flow that breaks the contract is rejected: Welcome first, summary last, equipment after transport, one step of every kind, unique IDs | Flow validation tests, including empty, count, duplicates, lifecycle, and prerequisites | Covered through B4 | 1 |
| B4 | Any loading, decoding, mapping, or validation failure replaces both sections with the built-in definition | Lossless loading, mapping, and atomic fallback tests | Unsupported-version scenario with the valid narrow-hours fixture discarded | 2, 6 |
| B5 | Unknown options are ignored, a selection step left with none is dropped with a warning, and an unknown equipment item fails mapping | Flow and wire mapping tests | — | 1, 2 |
| B6 | A choice step offers Continue only once something is selected | Choice view-model tests | Transport and service-area withhold scenarios | 4, 6 |
| B7 | Every equipment item configured for the transport must be confirmed | Equipment requirement, readiness, product-configuration, and view-model tests | Equipment confirmation scenario | 1, 4, 6 |
| B8 | Changing transport clears equipment readiness | Flow transport-change test | Transport-change scenario | 1, 6 |
| B9 | Weekly hours accept a point or a comma and must fall within the configured bounds | Weekly-hours bounds, parser, view-model, and message tests | Below-minimum, above-maximum, fractional, and configured-bound scenarios | 1, 4, 6 |
| B10 | The estimate is hours × base stops per hour × transport × area, computed exactly and rounded down once | Exact-decimal and delivery-capacity tests, including the `0.29 × 100` trap | Exact estimates with arithmetic in the happy path, step-rule, and configuration scenarios | 1, 5, 6 |
| B11 | Back, whether the system's or a requested one, rewinds to the visible step and keeps every answer; Start over is such a move to the top | Flow, coordinator, and browser-history tests | Browser Back, Forward, Start over, and reload scenarios | 3, 6 |
| B12 | A repeated callback, or one from a screen the courier has left, cannot advance or navigate | Coordinator stale-callback tests | — | 3 |
| B13 | Finishing the summary replaces the whole stack with the completion screen, which states the estimate and offers no way back, and reports the session once | Coordinator completion tests | Completion, browser Back from completion, and Plan another week scenarios | 3, 5, 6 |
| B14 | Planning another week starts at Welcome with no answers, once per tap, and not at all after the coordinator stops | Flow restart and coordinator plan-again tests | Plan-another-week scenario | 1, 3, 6 |
| B15 | Every screen scrolls instead of compressing, and keeps its action reachable, at accessibility text sizes | — | 200-percent zoom and 320-pixel walkthroughs assert focus, no horizontal overflow, no clipping or overlap, and primary-action reachability | 6, 7 |
| B16 | Counted copy uses the singular for exactly one | Counted-noun tests for numbers and bigints | — | 4 |
| B17 | The navigation adapter replaces, pushes, and pops the real stack and reports the index on top | Browser-history adapter and coordinator tests | Exercised by every scenario | 3, 5, 6 |
| B18 | Only automation replaces a configuration section, through the same validation | Configuration loading and fallback tests | Every fixture scenario through `page.route` | 2, 6 |
| B19 | Every screen passes the platform accessibility audit | — | The axe WCAG 2.1 AA scenario walks the six steps and the completion screen | — |

Mapping notes:

- B15's iOS accessibility text sizes become browser zoom to 200 percent and a 320-pixel viewport, both from WCAG, as D19 records.
- B17's UIKit adapter becomes the browser-history adapter, as D3 records.
- B18's debug launch override becomes Playwright request interception, as D17 records, so production code has no test hook at all.
- B19's system audit becomes an axe WCAG 2.1 AA scan, as D21 records; iOS added this ID in `v0.0.2`.

A dash means the behavior is fully decided below the user interface, so an end-to-end scenario would repeat a unit test at a much higher cost.

## 3. Unit tests

Unit tests port the iOS package tests rule for rule:

- flow validation and ordering;
- typed option mapping and config validation;
- atomic fallback;
- weekly-hours parsing;
- capacity and exact decimals;
- coordinator staleness and completion;
- view-model completion;
- composition.
- release-note extraction and link rewriting.

They use fakes for the navigation seam and keep test helpers with the test that needs them.
They render no DOM; browser behavior is Playwright's job.

Test names are descriptive English behaviors.
Use plain `describe`/`it` or `test` blocks with clear names rather than an additional BDD layer.
Assert typed values and exact results, not display strings.
No test sleeps.

## 4. End-to-end tests

The Playwright suite keeps the iOS layering:

```text
tests/e2e/
├── scenarios/   the courier's vocabulary; no locator
├── steps/       that vocabulary and the expectations a scenario states
├── pages/       one class per screen, holding locators
├── base/        the fixture that launches the app and serves configuration
└── fixtures/    JSON configuration sections
```

Scenarios read as what a courier does and what they should see.
Pages know how to reach controls on a screen and assert nothing about intent.
Elements are found by the shared structural test identifiers, never by display copy.
The suite runs on Chromium, Firefox, and WebKit, plus a phone-sized viewport.

The base fixture launches the built site, optionally after installing `page.route` handlers that fulfill `flow.json` or `config.json` with fixture text.
The app then uses its real loading, validation, and fallback pipeline.

### Test identifiers

The identifiers come from the iOS accessibility contract and become plain `data-testid` values:

| iOS identifier | Purpose |
|---|---|
| `onboarding.screen.welcome` | Identifies the Welcome screen |
| `onboarding.screen.transportMode` | Identifies the transport screen |
| `onboarding.screen.equipmentReadiness` | Identifies the equipment screen |
| `onboarding.screen.serviceArea` | Identifies the service-area screen |
| `onboarding.screen.weeklyHours` | Identifies the weekly-hours screen |
| `onboarding.screen.capacitySummary` | Identifies the summary screen |
| `onboarding.screen.setupComplete` | Identifies the completion screen |
| `onboarding.primaryAction` | The primary action on a screen |
| `onboarding.secondaryAction` | The secondary action on a screen |
| `onboarding.capacityEstimate` | The whole-stop estimate |
| `onboarding.option.<index>` | A selectable row, counted from the top |

The identifiers are defined once in the app and imported by the tests.

### Configuration fixtures

A scenario that needs a different configuration serves one of the files in `tests/e2e/fixtures` through `page.route`:

| Fixture | Section | What it changes | Used by |
|---|---|---|---|
| `flow-area-first.json` | flow | Service area before transport | B2 |
| `flow-unsupported-version.json` | flow | Contract version 2, which the client rejects | B4, together with `config-narrow-hours.json`, to prove the valid section is discarded too |
| `config-narrow-hours.json` | config | At most 10 hours, one equipment item each, every coefficient 1 | B9, B10 |

The fixtures are the iOS JSON files, unchanged, so another client of the same contract can reuse them.

### What a scenario asserts

- The estimate's number, with the arithmetic in a comment beside it.
- An unavailable action, then the input that makes it available, so a broken control cannot pass as a correctly disabled one.
- A rejected value, then an accepted one on the same step, so a field that ignores input cannot pass as one that validates it.
- The exact screen reached after Back, Forward, Start over, Plan another week, and completion.
- That every screen has no axe WCAG 2.1 AA violations.

No fixed waits are used.
Assertions rely on Playwright's auto-waiting, and a failed expectation points at the scenario rather than a helper.

### Accessibility audit

`tests/e2e/scenarios/OnboardingAxe.spec.ts` walks the six steps and the completion screen, calling `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()` on each and requiring an empty `violations` list.
It runs in all four Playwright projects. `@axe-core/playwright` is a test-only development dependency under [D21](PLAN.md#d21--accessibility-scanner-as-a-test-only-dependency) and does not reach the shipped bundle.
Focus, keyboard-only completion, 320 pixels, and 200-percent zoom stay covered by the other accessibility scenarios; screen-reader announcements remain a manual check.

### Web-only coverage

The suite covers what only the browser has:

- browser Back and Forward, including Back from completion;
- a reload in the middle of the flow;
- a 320-pixel viewport;
- 200-percent browser zoom;
- keyboard-only completion;
- focus placement after each step.

The 200-percent zoom scenario uses a 640x360 CSS viewport at double device scale, which is what a 1280x720 window exposes to CSS at 200-percent zoom.

### Reports

Reports are the HTML report, traces on first retry, and screenshots and videos on failure.
CI uploads them whatever the test result.
Playwright retries a failed test once in CI only, and the report records the retry.

## 5. Guards for the agent

`npm run test:hooks` drives each Claude Code hook with the payload Claude Code sends:

- the Bash guard proves its own rules and refuses chained and wrapped forms of commits, pushes, network clients, secret reads, and GitHub writes, and asks before package-manager installs and registry queries;
- the ESLint hook returns a violating TypeScript file to the agent against a real ESLint run, passes a clean one, ignores other files, and reports missing dependencies instead of passing silently;
- the Stop hook blocks on a violated boundary and names the rule, lets a clean tree through, and does not block a stop that is already continuing.

The boundary guard's `--self-test` builds a broken tree and proves that every rule class fires.
Both self-tests run first in `npm run verify`.

## 6. Running

| Command | What runs | When |
|---|---|---|
| `npm run test:unit` | Every Vitest unit test | While editing |
| `npm run test:e2e` | Builds the site, serves it with `vite preview`, and runs Chromium, Firefox, WebKit, and phone projects | Before a block is done, and after changing a screen, identifier, coordinator, history behavior, or fixture |
| `npm run test:hooks` | Every hook and the Bash guard | After touching `.claude/hooks/` |
| `npm run check:boundaries` | The layer, wire, and domain-purity guard | After changing imports, ownership, or configuration identifiers |
| `npm run check:boundaries -- --self-test` | The broken-tree proof for that guard | After changing the guard |
| `npm run verify` | Hooks, boundaries, lint, types, unit tests, and build | Before calling any change done |

Playwright browsers are installation setup, not package dependencies. Run `npx playwright install` once locally; CI runs `npx playwright install --with-deps`.
On macOS 27, the test configuration gives the bundled Firefox a scratch CoreFoundation home and disables its content sandbox, because that OS protects Firefox's default app-data directory and the bundled build exits before loading a page. CI runs Firefox on Linux and does not need the workaround.

## 7. Not automated

| What | Why | How it is checked instead |
|---|---|---|
| Visual regressions | Playwright's `toHaveScreenshot` needs a baseline per browser and operating system, and D13 rejects a snapshot stack for that ownership and update cost | Layout is asserted structurally (overflow, clipping, overlap); appearance is checked by eye in the release check |
| Coverage percentage | Not a target under D12 | The behavior table above |
| A real on-screen keyboard, notch, and Safari toolbar | Playwright opens none of them, so the suite reports a lower visible area instead | Checked by hand for design 5.0 in Safari on the iOS Simulator: iPhone SE with iOS 18.2 and iPhone 17 with iOS 27.2 |
| Screen-reader announcements | A browser-driven suite cannot hear them reliably | Manual review with a screen reader in the release check |
| A real deployed Pages smoke test | The suite runs offline against the same `dist/` that is deployed; checking the public URL would be a network call outside the suite | Manual smoke test after deployment |
