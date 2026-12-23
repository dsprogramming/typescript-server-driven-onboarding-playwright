# Definition of Done

## Global criteria

- [ ] Code, comments, identifiers, documentation, and commit messages are in English.
- [ ] `npm run verify` exits successfully.
- [ ] The layer graph, raw-wire boundary, and domain purity hold.
- [ ] Changed behavior has tests at the narrowest useful boundary, and the matching row in [TESTING.md](TESTING.md) is updated.
- [ ] Documentation reflects changed contracts, decisions, and deferred work.
- [ ] No secrets, local user state, build output, or runtime dependency appears unintentionally.
- [ ] AI tooling has not committed or pushed; the person receives the command.
- [ ] CI passes once the repository exists on GitHub.
- [ ] `npm run test:e2e` passes in Chromium, Firefox, WebKit, and the phone viewport.

## Block 0 — Repository foundation

- [ ] The local repository, `.nvmrc`, `package.json`, and `package-lock.json` are tracked.
- [ ] The minimal Vite shell builds with zero runtime dependencies.
- [ ] `npm run verify` passes locally and in CI.
- [ ] The boundary guard checks imports, package usage, raw wire identifiers, and domain purity, and its self-test proves every rule class.
- [ ] The Claude Code workspace has skills, agents, commands, hooks, permissions, and hook tests.
- [ ] The decisions, architecture, configuration, testing, Definition of Done, AI workflow, README, and CHANGELOG exist and describe this block.
- [ ] The durable content of the local kickoff brief has moved into tracked documents.

## Block 1 — Domain

- [ ] The value objects validate themselves and contain no DOM or Node access.
- [ ] The flow validates completeness, unique IDs and kinds, lifecycle positions, and prerequisites.
- [ ] Equipment readiness requires transport and is cleared when transport changes.
- [ ] Weekly hours parse a point or a comma within bounds and reject partial or repeated input.
- [ ] Capacity configuration rejects invalid or incomplete values.
- [ ] The exact decimal type computes the estimate and rounds down once, with a binary-floating-point trap test.
- [ ] The ported domain unit tests pass.

## Block 2 — Data

- [ ] DTOs and raw wire identifiers are private to `data`.
- [ ] JSON numbers are read losslessly into the exact decimal type.
- [ ] Unsupported versions, incomplete maps, ambiguous identifiers, and unknown equipment items fail validation or mapping.
- [ ] Flow and configuration publish atomically as one domain definition.
- [ ] Any source, parsing, mapping, or validation failure returns the complete built-in definition.
- [ ] The same `flow.json` and `config.json` from iOS are deployed with the site and covered by tests.
- [ ] Every iOS mapping and fallback rule has a unit test.

## Block 3 — Navigation

- [ ] The history adapter implements the seam, and the coordinator owns the flow and navigation.
- [ ] System Back and requested Back converge on one rewind path and keep answers.
- [ ] Forward returns to an already-visited step in the current run and new input discards the forward entries.
- [ ] Start over is a review with answers kept; Plan another week clears the session and starts a new run.
- [ ] Completion cannot be left by Back for the completed run, and the summary can no longer act after it is replaced.
- [ ] Reload starts at Welcome with no answers.
- [ ] Repeated and stale callbacks cannot advance or navigate.
- [ ] The ported coordinator, history, and completion tests pass.

## Block 4 — Design system and screens

- [ ] The six steps and the completion screen render with the iOS copy, including singular and plural forms.
- [ ] View models own screen state and intent methods, never navigation or flow state.
- [ ] Every control the tests need has its shared `data-testid`.
- [ ] The flow works by hand in a browser from Welcome to completion and back.
- [ ] The view-model and composition tests pass.

## Block 5 — Playwright foundation

- [ ] Playwright configuration, the base fixture, pages, and steps exist.
- [ ] The happy path passes in Chromium, Firefox, and WebKit.
- [ ] The suite runs against the built site served by `vite preview`.
- [ ] The browser matrix runs in CI with an HTML report artifact.
- [ ] Playwright retries once in CI only, and the report shows the retry.

## Block 6 — Full scenario coverage

- [ ] All 16 iOS scenarios are ported with the same layering.
- [ ] The web-only scenarios cover Back, Forward, Back from completion, reload, 320 pixels, 200-percent zoom, and keyboard-only use.
- [ ] The three configuration fixtures are served through `page.route`.
- [ ] Every B1 to B19 row has its web test, or a dash with a recorded reason.
- [ ] The exact estimates and arithmetic are asserted in the scenarios.

## Block 7 — Accessibility and resilience

- [ ] Every screen scrolls instead of compressing at 200-percent zoom and at a 320-pixel viewport.
- [ ] The primary action stays reachable on every screen.
- [ ] Focus moves to the step heading after navigation.
- [ ] The whole flow can be completed with the keyboard alone.
- [ ] The accessibility scenarios pass in every browser.

## Block 8 — GitHub Pages

- [ ] `deploy.yml` runs the same gates before publishing.
- [ ] A version tag deploys the built site and publishes a GitHub release from that version's section of `CHANGELOG.md`.
- [ ] A failed gate publishes nothing.
- [ ] The Pages URL loads the built site at the repository path.
- [ ] A manual dispatch can deploy the current default branch.

## Block 9 — Documentation and release

- [ ] README has the live demo link, CI and Pages badges, the parity statement, the test pyramid with current counts, and an honest "What is missing".
- [ ] The README explains how to open the latest Playwright report.
- [ ] `CHANGELOG.md` has a release section that matches the tag.
- [ ] Counts in README and this document match the last runs.
- [ ] Release `v0.0.2` is tagged, the live demo works, and the iOS behavior table maps row for row.

## Block 10 — Design 5.0

- [ ] Every token has the name and the value of the design, in light and dark, and the style sheet is generated from one source.
- [ ] Every icon and illustration of the design is present, with its dark version where the design has one.
- [ ] Every component shows each state on the design kit page in light and dark.
- [ ] The six subjects of a scene look right in a wide, a tall, and a low area.
- [ ] The cases of the iOS `ScreenPlanTests` pass, together with the web limits of D27.
- [ ] The scaffold plans a screen before its first paint, and a resize keeps the step, the text, and the focus.
- [ ] The buttons stay in place while the content scrolls, and the last item can be scrolled clear of them.
- [ ] Back keeps every answer, and Welcome and the completion screen have none.
- [ ] The seven screens and the loading screen use components and tokens only, and a guard reports a raw value.
- [ ] The Content Security Policy is unchanged, and no screen violates it.
- [ ] The inputs, assertions, and identifiers of the tests from before the design are unchanged.
- [ ] `npm run verify` passes after every step, and `npm run test:e2e` after steps 6, 7, and 8.

## Block 11 — Design 5.0 polish

- [ ] Every screen is checked in the four arrangements, in light and dark, and with forced colors.
- [ ] Every option and button can be reached at large text, at 200-percent zoom, at 640x360, and at 320 pixels.
- [ ] The whole flow works with the keyboard alone, and focus stays visible.
- [ ] The action is reachable with an on-screen keyboard, checked in Safari on the iOS Simulator.
- [ ] A step changes with a short transition, and at once when Reduce Motion is on.
- [ ] The README screenshots, counts, and documents describe design 5.0.

## Release-readiness check

- [ ] `npm run verify` passes.
- [ ] `npm run test:e2e` passes in all three browsers, plus the phone viewport.
- [ ] The 200-percent zoom, 320-pixel, keyboard-only, and focus scenarios pass.
- [ ] The summary explains that the capacity value is an estimate, and the completion screen that nothing is stored.
- [ ] A reload mid-flow starts again at Welcome.
- [ ] A browser Back from completion does not reopen the steps.
- [ ] The test and behavior counts in the README and TESTING.md match the last runs.
- [ ] A case-insensitive audit finds no obsolete product names or unrelated concepts.
- [ ] Review the final diff and provide the commit and tag commands without executing them.
