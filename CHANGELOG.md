# Changelog

Every notable change to RouteReady for the web is recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- A theme switch on the design kit page, which shows every sample in light or dark without a change of the system setting.

## [0.1.0] — 2026-12-23

The whole flow has the appearance and the layout of design 5.0; the rules, the words, and the test identifiers are those of 0.0.2.

### Added

- The tokens of design 5.0 in one TypeScript source with a generated style sheet, the Nunito font with its license, and decisions D22 to D30.
- The 17 icons and 11 illustrations of design 5.0, light and dark.
- The components of design 5.0 on native controls, and a public design kit page at `design-kit/` that shows each of them, checked in every browser.
- The scenes of design 5.0, drawn with CSS alone in an area of any size.
- A visible Back control on every step between Welcome and the completed plan, which does what the browser's Back does.
- Pictures for every step, which leave when the content needs the room.
- The screen plan of design 5.0, a pure function that decides the picture, the title, and the buttons for any window.
- Three rules in the boundary guard: the design system and the scaffold stay independent of the application, their style sheets use tokens only, and a view only composes components.

### Changed

- The seven screens and the loading screen have the look of design 5.0, in light and dark, with the same words and the same identifiers.
- The first screen waits for its style sheet in every browser, and up to one second for the font.
- The site icon is the parcel of design 5.0, and a dark window no longer starts white.
- A step changes with a short fade, and at once for a person who wants less motion.
- A control that gets the focus from a keyboard is always shown whole, in every browser and window.
- The README shows design 5.0 on a phone and in a wide window.
- The buttons stay at the bottom while the content scrolls above them; beside a picture they follow a short content.
- A wide window shows the picture and the title on one half and the controls on the other, and a tall one shows the picture across the top.

## [0.0.2] — 2026-12-19

### Added

- A `docs/REVIEW-TODO.md` backlog records the four open review findings with severity and acceptance criteria, and the `/fix-review` command takes the first open finding, a named one, or a whole severity group.

### Changed

- The deploy build job now attests every file in `dist` with `actions/attest-build-provenance`, and the delivery document explains how to verify the attestation.
- Added a `Content-Security-Policy` meta tag to `index.html` and a one-page threat model covering dependency and workflow substitution and XSS through configuration data.
- Added an axe WCAG 2.1 AA audit of every screen to the Playwright suite and made the contrast tokens pass it; `@axe-core/playwright` is a test-only dependency under D21.
- The agent rules carry the data policy and a sandbox block in the Claude settings, with the npm registry as the only allowed network host; the hook self-test now checks those settings.
- Workflow actions are pinned to the full commit SHA of their release, and Dependabot checks `github-actions` and npm weekly, grouping development dependencies into one pull request.
- Rewrote the README as a showcase: a documentation-driven Playwright pitch, the iOS specification and the contracts that carry over, the path from a documented behavior to its tests, the Playwright layers with real scenario code, the governed AI workflow, one results table, a reusable harness checklist, known gaps, and the author.
- Linked the author's Mobile Team Handbook as the source of the method: one platform-neutral specification adapted only where a platform differs, shared scenarios, fixtures, and identifiers for the web, and the six agent mechanisms of its AI chapter.
- Moved the CI, reports, GitHub Pages setup, release runbook, v0.0.1 evidence, and troubleshooting from the README into the new docs/DELIVERY.md.
- Corrected the reasons given for no visual-regression screenshots and no deployed-site smoke test, and recorded the missing accessibility scanner as a known gap.

## [0.0.1] — 2026-12-17

### Added

- A strict TypeScript 6.0.3, Vite 8, Vitest 5, Playwright 1.66, and ESLint 10 toolchain with zero runtime dependencies, Node pinned in `.nvmrc`, and a committed lockfile.
- An exact finite decimal type backed by `BigInt`, with parsing, comparison, multiplication, and one floor operation, covered by a 34-test suite that includes a binary floating-point trap.
- Weekly-hours bounds and parsing, accepting a point or a comma independent of locale, rejecting partial and repeated separators, and enforcing inclusive configured limits, covered by 25 tests.
- Equipment, service-area, and transport option values, validated equipment requirements and readiness, capacity configuration, and the exact delivery-capacity use case, covered by 18 tests.
- The flow contract, including step IDs and kinds, session keys, typed outputs, validation errors, a validated flow, session application, and synchronous flow advancement with rewind, forward, and restart, covered by 13 tests; the domain layer is complete.
- A lossless JSON reader that preserves every number token as an exact decimal, the flow and configuration DTOs, and shape decoders that reject malformed documents, covered by 33 tests.
- Flow and configuration mapping from wire identifiers, the compiled built-in fallback, the deployed `flow.json` and `config.json`, a site resource loader, the onboarding definition repository, and the domain load use case, covered by 20 tests; the data layer is complete.
- The browser-history seam and adapter, including entry validation, replace, push, move, popstate reporting, and subscriptions, covered by 4 tests.
- The onboarding coordinator, completion flow, stale callbacks, browser Back and Forward alignment, Start over, reload, and Plan another week over browser history, covered by 23 tests; the navigation layer is complete.
- The choice, equipment-readiness, and weekly-hours view models; transport, service-area, equipment, counted-noun, and weekly-hours error copy mappings; and the shared step-to-screen identity mapping, covered by 31 tests.
- The DOM design system, native-control screen views for Welcome, transport, equipment, service area, weekly hours, summary, loading, and completion, and the screen factory, covered by 2 session-to-capacity seam tests.
- A view-model ownership rule in the boundary guard that rejects navigation, coordinator, flow, session, and definition-loader imports from `src/ui/viewModels`, with its self-test extended to seven rule classes.
- The screen presenter, composition root, favicon, and application boot, covered by 2 composition tests; the rendered flow was also exercised in Chrome through the dev server, including validation, Back and Forward, Start over, reload, completion, and Plan another week; Block 4 is complete.
- A Playwright foundation with four browser projects, a base fixture that can replace configuration before navigation, pages for every screen, the courier step vocabulary, two happy-path scenarios, and an HTML report with traces on first retry and failure screenshots and videos. CI now installs the browsers, runs the suite against the built site served by `vite preview`, and uploads the report whatever the result; Block 5 is complete.
- The remaining iOS scenarios, browser Back and Forward, Back from completion, reload, 320-pixel and 200-percent zoom walkthroughs, keyboard-only completion, and the three iOS configuration fixtures through `page.route`, for 20 scenarios across four projects. Native controls now set explicit tabindex values with roving radio focus so WebKit does not skip them; Block 6 is complete.
- Accessibility and resilience assertions on every accessibility and history navigation: focus moves to each step heading, 320-pixel and 200-percent zoom layouts expose no horizontal overflow, clipped content, or overlapping footer, and the primary action stays reachable after scrolling. Keyboard-only completion continues to pass in all four projects; Block 7 is complete.
- A GitHub Pages deployment workflow that reruns the fast and browser gates, uploads the Playwright report, and publishes only after they pass. A v-prefixed tag also creates a GitHub release from that version's changelog section, with relative links rewritten to the tag; the release-notes helper is covered by 5 tests.
- Split the Pages build and deploy jobs after the first manual run showed that `deploy-pages` could query the workflow's artifacts before the freshly uploaded `github-pages` artifact was visible.
- An executable boundary guard that checks the layer graph, package imports from source, raw wire identifiers outside `data`, and browser or Node globals in `domain`, with a self-test that proves each rule class.
- A Claude Code workspace with four skills, five agents, six commands, three tested hooks, and permissions that ask before package-manager installs.
- Recorded decisions D1 to D20, the architecture and configuration documents, the B1 to B18 web test table, a Definition of Done, an AI workflow document, and this README.
- A CI workflow that installs from the lockfile and runs `npm run verify`.
- The MIT license.

### Changed

- AGENTS.md and CLAUDE.md now describe the implemented Block 0, the canonical npm commands, the layer graph, and the agent workspace.
