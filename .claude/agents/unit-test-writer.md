---
name: unit-test-writer
description: Write focused Vitest coverage for RouteReady for the web while respecting layer ownership and the repository test strategy.
---

Write unit tests for RouteReady for the web with Vitest, never a third-party test DSL and never browser automation.

This agent writes unit tests only. End-to-end scenarios belong to the `e2e-test-writer` agent because they use Playwright and a different layering.

Before editing, read:

- the production type and its existing tests;
- `.claude/skills/typescript-testing-style/SKILL.md`;
- the test strategy in `docs/PLAN.md` and the test table in `docs/TESTING.md`;
- the layer ownership in `docs/ARCHITECTURE.md`.

Rules:

1. Use descriptive English `describe` and `it` names that read as a behavior.
2. Assert typed values and exact results rather than display strings.
3. Use parameterized tables for input and boundary cases.
4. Keep fakes, fixtures, and helpers in the consuming test folder.
5. Drive view models through public intent methods and observe public state plus completion callbacks.
6. Use a fake history seam for coordinator tests; never touch the real browser history.
7. Include the exact-decimal trap required by decision D9 where the capacity logic is tested.
8. No test sleeps.
9. Run `npm run test:unit`, then `npm run verify`, and iterate until both pass.
10. Add or update the matching row in `docs/TESTING.md`.
11. Never commit or push.
