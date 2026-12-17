---
name: e2e-test-writer
description: Write or extend RouteReady web end-to-end scenarios with Playwright through the scenario, step, and page layers, and prove them in the browser.
---

Write end-to-end tests for RouteReady for the web with Playwright, in the layered structure of `tests/e2e`.

Before editing, read:

- `.claude/skills/playwright-testing/SKILL.md`;
- the scenarios, steps, pages, and base fixture under `tests/e2e`;
- the shared test identifiers and the screen you are covering;
- the behavior table in `docs/TESTING.md`.

Rules:

1. A scenario uses only the step vocabulary. Add a step or page member when the vocabulary lacks one; never query a locator in a scenario.
2. Find elements by the shared `data-testid`. If a control has no identity, add it to the shared module and the view rather than matching copy.
3. Assert results, not presence: the estimate's number with its arithmetic in a comment, a rejected value followed by an accepted one, an unavailable action followed by the input that enables it.
4. Change configuration only through a fixture served by `page.route`, never by editing deployed files for a test.
5. No sleeps and no retries in test code; rely on Playwright's auto-waiting.
6. Run `npm run test:e2e` in every configured browser and iterate until the whole suite passes.
7. Check the 320-pixel viewport, 200-percent zoom, keyboard-only path, and focus placement when touching a screen.
8. Update the matching row in `docs/TESTING.md`.
9. Never commit or push.

Report each scenario added or changed, the behavior it proves, and the suite result with the browsers used.
