# Plan and recorded decisions

This document records the current design so future changes do not silently replace earlier trade-offs.

The iOS app at tag `v0.0.2` is the behavioral specification.
The appearance and the layout come from the later design commit that [D22](#d22--design-source) names.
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
[D28](#d28--screen-scaffold-and-fixed-buttons) replaces the place of the actions with fixed buttons, which stay reachable under the same checks.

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

### D22 — Design source

Design 5.0 is a new appearance of the same flow.
Its source is the iOS repository at commit `ee457a22bb0d49bc995907800dbf8112efa4bbe0`: `docs/design` for the rules and values, and `LocalPackages/DesignSystem` for the vector files.
Only the appearance and the layout come from that commit; behavior, copy, validation, and test identifiers stay with `v0.0.2`.
When a picture and a number disagree, the number wins, except where the notes of the Android port explain a correction.
The Android port at commit `4464d18d4005811e231a9deb927830b540429532` is the worked example; the decisions its notes mark for any port are repeated here unless a web reason is recorded.
The order of work is the one in `docs/design/PORTING.md` of the design commit, with one commit per step.

### D23 — Design tokens and font

`src/ui/design-system/tokens/tokens.ts` is the only source of colors, text styles, distances, radii, and sizes, under the names the design gives them.
`npm run generate:tokens` writes `tokens.css` from it, and a unit test fails when the two differ, so the style sheets and the screen plan cannot use different numbers.
The custom properties keep the exact names, such as `--color-textPrimary`, so one search finds a token on every platform.
Text sizes, line heights, and tracking are in `rem` and follow the text size of the browser; distances and sizes are in pixels.
Colors and illustrations switch under the same `prefers-color-scheme` query, so they cannot disagree.
The font is Nunito, the stand-in the design names for SF Pro Rounded, as one variable file copied from the Android port, where the person approved its download.
Its SIL Open Font License 1.1 is published with the site as `licenses/Nunito-OFL.txt`.
The file is TrueType, 277 KB or 127 KB with gzip; WOFF2 would save little more and needs a conversion tool.

The design system lives in one CSS cascade layer.
Rules outside the layer win, so the new styles can grow beside the old ones without changing a screen before its step.

Rejected alternatives: values typed in both TypeScript and CSS (they drift), a token file in JSON (it adds a generation step for types that TypeScript gives for free), and `light-dark()` (illustrations would need a second mechanism).

### D24 — Artwork

The SVG files are used without a change.
An icon is a CSS mask filled with `currentColor`, so the component that shows it gives it its color; with forced colors it takes the text color of the system.
An illustration is a background image whose dark file applies under the same query as the dark colors.
Each drawing is one class, and `Icon` and `Illustration` name those classes for the components, with a prefix that keeps them apart from the wire identifiers of [D7](#d7--typed-option-identity).
The files are inlined into the style sheet, which the policy already allows for images, so no picture arrives after its text; the font stays a file.
All 38 files together add less than 6 KB to the style sheet after gzip, and a test keeps them small and limited to plain shapes.
The parcel takes the 124 x 124 of the design instead of the 200 x 200 of its file.

### D25 — Components and Back

Components wrap native controls: a selection card is a radio button for a single choice and a checkbox for an item to confirm, and a field owns its label and its message.
A button label shrinks to 75% and then wraps, so no word is lost; at accessibility text sizes it only wraps.
The rows of an information card keep 4 above and below their text, and the caption of the capacity card wraps beside the parcel.
On a card narrower than 300, which only a window narrower than any phone of the design has, the parcel gives its room to the number.
The design leaves the focus ring to the platform, so the web adds its two values to the tokens: 3 wide and 2 away from the control.
With forced colors, which remove every background, a surface gets an edge.

CSS cannot tell how large the person made the text, or whether a label fits its lines, so one small function, `typeset`, answers both and changes only a custom property and an attribute.

Every step except Welcome and the completion screen shows a Back control.
It sends the existing `previousStep` request of [D3](#d3--browser-history-navigation), so it does exactly what the browser's Back does and keeps every answer.
Its circle of 44 stands 16 from the leading safe edge and 2 below the upper one, and over a scene it takes `sceneBubble`, because `card` is almost the color of the dark sky.
It comes before the heading in the document, so the order for a screen reader is Back, title, description, content, buttons, and Tab from the focused heading still goes to the first control.
It adds no test identifier; tests find it by its role and name.

### D26 — Scenes

A scene is drawn with CSS alone: container units give the scale, and `sin()` and `cos()` place the icons on their arc.
This differs from the pure geometry function of the Android port, because the browser can scale the drawing itself, without a script when the window changes.
The town is one background image that repeats from the middle, so it covers any width without counting strips.
The script only builds the parts and gives each bubble its angle; the numbers of the design are tokens without a unit, which the scale of the scene multiplies.
Browser tests check where the parts stand in a wide, a tall, and a low area.
With forced colors a whole scene keeps its own colors, and the one behind a title goes away, because the words there need the background of the system.

### D27 — Screen plan and its limits

`ScreenLayout` picks one of the four arrangements of the design, and `screenPlan` adds the measured heights and decides the picture, the title, and the buttons in one place.
Both are pure functions, so unit tests pin every limit without a browser.

- A window is regular from 600 CSS pixels of width and 480 of height, so the 640x360 of the zoom test stays in one short column.
- The text scale is the root font size divided by 16.
  Above 1.0 counts as above the default size, and from 1.5 as an accessibility size, the limits of the Android port.
  Browser zoom is not larger text: it makes the window smaller in CSS pixels.
- The upper inset covers Back wherever a screen shows it.
- The buttons have three places: fixed at the bottom, after a short content beside a picture, and after the content in a window too low for both, as [D28](#d28--screen-scaffold-and-fixed-buttons) describes.

The plan has no state before the first measurement, which the iOS one needs: the browser measures and places a screen in one step, so the heights are always known.
`src/ui/scaffold` holds the plan and imports the design system only.

The browser's own bars can leave a phone less than 700 of height, which gives it the short column; the limit of the design stays.

### D28 — Screen scaffold and fixed buttons

The buttons stay at the bottom while the content scrolls above them; in the split arrangement they follow the content until it no longer fits.
This replaces the rule of [D19](#d19--web-presentation-and-accessibility) that actions stay in the document flow.

The scaffold attaches a screen, measures it, makes the plan, and applies it in one synchronous step before the browser paints, so no picture appears late and moves the content.
A `ResizeObserver` repeats that when the window, the text size, or the content changes.
The widths and the text styles come first, because they decide how the words wrap; every other distance follows the measured heights, so a second pass never changes the first.
A screen gets an `AbortSignal` when it is shown, and the presenter ends it at the next screen, so nothing keeps watching a screen that is gone.
Elements never move in the document, so the typed text, its focus, and the scroll position survive.
Beside a picture only the content scrolls; the title leaves the scrolling part through CSS and stands on the other half.
A title in large text that is higher than its half scrolls on its own.
Every picture stands behind the content in one part of the screen, and nothing scrolls while one that shares the space of the content shows.
A control that gets the focus from a keyboard is shown whole, because Firefox leaves it half covered when a part of it is already in view.
In very large text a long word breaks between syllables with a hyphen.
A scrolling part without a control inside gets a tab stop and the name of the screen, because Safari gives it none.
Calculated sizes are written through `style.setProperty`, which the Content Security Policy allows; no markup carries a style attribute.

The visible height follows `visualViewport`, so the buttons stay above an on-screen keyboard; pinch zoom is ignored.
The page asks for the whole display with `viewport-fit=cover`, so a scene reaches its edges, and the safe area keeps the words and the controls clear of a notch.
When less than 120 would stay for the content, the buttons follow it and are reached by scrolling.
The Android port lets the keyboard cover them there; here they stay reachable without closing the keyboard, and the same rule covers a low window without one.

Loading waits up to one second for the font, in parallel with the configuration.
If the font is later than that, the visible screen keeps the system font and the next one uses Nunito, so a late font never moves a screen.
The style sheet therefore names the system font first, and an attribute of the root element that is set only together with a new screen adds Nunito.
The application starts after its style sheets, because Safari runs a module without waiting for them, and a screen that is measured without its styles gets a wrong plan.

### D29 — Site icon, first paint, launch, and fold

The site icon is the parcel on `launchBackground`, one SVG file with a light and a dark version, without the cheeks and the light in the eyes, which are lost at the size of a tab.
The icon for a home screen is the light iOS app icon at 180 x 180, because iOS shows neither an SVG icon nor transparency there.
A browser has no launch screen: the page names its color schemes before any style arrives, so a dark window does not start white, and the loading screen follows on `background`.
The bar of the browser takes `background` too, and a test compares every one of these colors with the tokens.
A partly folded screen is not handled, because only some browsers report it; the split arrangement already keeps 36 clear on both sides of the middle. See TD9.

### D30 — Additions to the design

The person approved two additions that the design does not have.

- A public design kit page shows every token, component state, and scene.
  It is built from the same components at `design-kit/`, under the same Content Security Policy, and shares no code path with the application's start-up.
  Playwright checks the components on it in the built site.
  The page starts in the theme of the system, and a switch that stays in view shows it in light or dark.
  The switch changes the media of the `prefers-color-scheme` rules that are already loaded, so the design system keeps its one mechanism from [D23](#d23--design-tokens-and-font) and the application ships no second one.
  The choice is not stored, and the application itself has no switch, because the design gives it none.
- A step changes with a short View Transition where the browser supports it, and at once when Reduce Motion is on.
  It is only a fade of 0.2 seconds over the page, so a quick tap reaches the new screen under it, and the first screen appears without it.

Layout depends only on browser features that are widely available; a newer feature may only improve what already works without it.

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
| A component that loses its keyboard use, its size, or its text | Design kit scenarios in every browser, with an axe audit in light and dark |
| A picture, a title, or buttons that take the wrong place in some window | The cases of the iOS `ScreenPlanTests` and a test on both sides of every limit |
| A part of a scene in the wrong place | Position tests of the scene in four areas, in every browser |
| A raw color or size, or a style that names a token nobody defines | Boundary guard, BOUND-8 for style sheets and BOUND-9 for views |
| A missing or wrong picture, or one that stays light in dark | Artwork tests against the table of the design |
| A token that differs from the design, or a style sheet that differs from the tokens | Token tests against the design tables, contrast tests, and a test of the generated file |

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
| 10 | Design 5.0: tokens and font, artwork, components, scenes, screen plan, scaffold, screens, site icon; one commit per step | Implemented |
| 11 | Design 5.0 polish: every arrangement, light and dark, large text, zoom, 320 pixels, keyboard, step transition, README screenshots | Implemented |

## 5. Deferred work

| ID | Deferred item | Revisit trigger |
|---|---|---|
| TD1 | HTTP configuration source | A versioned server endpoint and ownership policy exist |
| TD2 | Caching and offline expiry | Remote configuration is introduced |
| TD3 | Localization and a string catalog | A second supported locale or copy-management workflow exists |
| TD4 | Analytics | Events, consent, and data-retention requirements are defined |
| TD6 | Production forecasting | Historical operational data and an accuracy target exist |
| TD9 | A picture that ends at the fold of a partly folded screen | Every supported browser reports the fold |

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
