---
name: typescript-testing-style
description: Load before writing or changing RouteReady web unit tests. Defines Vitest conventions, deterministic seams, and risk priorities.
---

# TypeScript testing style

Use Vitest for every unit test.
Do not introduce a BDD layer, a DOM emulation environment, or a third-party assertion library without a recorded decision.

Browser behavior belongs to Playwright under `.claude/skills/playwright-testing/SKILL.md`.

## Test shape

```ts
import { describe, expect, it } from 'vitest';

describe('Onboarding flow', () => {
  it('clears incompatible equipment readiness when transport changes', () => {
    const flow = flowWithBicycleReadiness();

    flow.moveTo(1);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });

    expect(flow.session.transportMode).toBe(TransportMode.Car);
    expect(flow.session.equipmentReadiness).toBeNull();
  });
});
```

Rules:

1. Names describe a behavior in English; `describe` names the boundary and `it` states the behavior.
2. Use Arrange/Act/Assert comments only when a multi-stage test benefits from them.
3. Assert typed values and exact results, not display copy.
4. Use `it.each` or `test.each` for parsing and boundary tables.
5. Drive view models through public intent methods and capture completion callbacks.
6. Use a fake history adapter and fake screens for coordinator tests; never touch `window.history` in a unit test.
7. Keep fakes, fixtures, and helpers with the test folder that consumes them.
8. No test sleeps. A test that waits waits on a fake's observable state.
9. Use the exact decimal type in fixtures; do not write fractional expectations as binary floats.
10. Add or update the matching row in `docs/TESTING.md`.

## Priority order

1. Flow completeness, ordering, and prerequisites.
2. Equipment completeness and transport-change invalidation.
3. Weekly-hours parsing and bounds.
4. Configuration version, unknown identifiers, incomplete maps, and atomic fallback.
5. Capacity, exact decimals, and single round-down behavior, including a `number` trap.
6. Coordinator cancellation, stale callbacks, history alignment, and completion.
7. History adapter push, replace, back, and forward behavior.
8. View-model completion paths.
9. Concrete composition.

Test where risk lives rather than chasing a coverage percentage.
Run `npm run test:unit` for the affected suite and `npm run verify` before declaring the change done.
