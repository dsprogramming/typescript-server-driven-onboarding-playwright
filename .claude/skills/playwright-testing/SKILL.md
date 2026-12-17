---
name: playwright-testing
description: Load before writing or changing RouteReady web end-to-end tests, test identifiers, or configuration fixtures.
---

# RouteReady end-to-end tests

Playwright is the only layer that touches a browser.
Unit tests follow `.claude/skills/typescript-testing-style/SKILL.md`.

## Layers

Each layer speaks only to the one below it:

```text
tests/e2e/
├── scenarios/   what a courier does and should see; no locator
├── steps/       that vocabulary and its expectations
├── pages/       one class per screen, holding locators
├── base/        the fixture that launches the built app and serves configuration
└── fixtures/    JSON configuration sections
```

1. A scenario reads as what a courier does and what they should see; it never touches a locator.
2. A page knows how to reach controls on its screen and asserts nothing about intent.
3. Shared helpers point failures at the scenario rather than at the helper.
4. The base fixture launches the built site at Vite's base path, optionally with configuration routes installed before navigation.

## Identity

- Elements are found by the shared structural `data-testid`, never by display copy.
- The identifiers are the iOS accessibility identifiers, including `onboarding.screen.*`, `onboarding.primaryAction`, `onboarding.secondaryAction`, `onboarding.capacityEstimate`, and `onboarding.option.<index>`.
- Selectable rows are addressed by position, because configuration decides which options exist and in what order.
- A new screen adds its identifier once to the shared module and uses it in the view and the page.

## Configuration

- A scenario that needs another configuration passes a fixture to the base fixture, which calls `page.route` for `flow.json`, `config.json`, or both.
- The routes must be installed before the page loads the app.
- The fixture text passes through the real parsing, mapping, validation, and fallback pipeline.
- Production source has no override hook.
- A new fixture is a JSON file in `tests/e2e/fixtures` plus a case in the fixture helper that says in one sentence what it changes.

## What to assert

- Assert the product's result, not that something appeared: the estimate in whole stops, with the arithmetic in a comment beside it.
- Pair every unavailable action with the action that makes it available, so a broken control cannot pass as a correctly disabled one.
- Follow a rejected value with an accepted one on the same step.
- Assert the exact screen reached after Back, Forward, Start over, Plan another week, completion, and reload.
- Assert keyboard-only completion and that focus lands on the new step heading.

## Browser-only coverage

- Chromium, Firefox, and WebKit.
- A phone-sized viewport.
- 320-pixel width.
- 200-percent browser zoom.
- Browser Back and Forward, including Back from completion.
- A reload in the middle of the flow.

## Running

`npm run test:e2e` runs the Playwright suite against the built site.
The suite is a separate gate from `npm run verify`.
Run it after changing a screen, an identifier, the coordinator, history behavior, or a fixture.

No fixed waits.
No retries in test code; CI retries once, and the report records it.
The HTML report, traces on first retry, and screenshots and videos on failure are uploaded as artifacts.

## Adding a screen

1. Add its shared identifier.
2. Add a page under `tests/e2e/pages` and a property in the step vocabulary.
3. Add the steps a courier takes on it.
4. Add a scenario for its own rule and a line in the accessibility walkthrough.
5. Update its row in `docs/TESTING.md`.
