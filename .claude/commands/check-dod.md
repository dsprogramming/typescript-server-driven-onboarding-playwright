---
description: Verify a RouteReady web work block against its Definition of Done (usage — /check-dod 5)
---

Verify block $ARGUMENTS against `docs/DEFINITION-OF-DONE.md`.

1. Run `npm run verify`. Do not continue with a failing verification.
2. When the block touches browser behavior and the suite exists, run `npm run test:e2e`.
3. Check every item in the block checklist against the actual repository using file and command evidence.
4. Confirm that layer boundaries, raw-wire containment, and domain purity are clean.
5. Confirm the relevant architecture, configuration, plan, testing, and workflow documentation still match the code.
6. Report `criterion | PASS/FAIL | evidence`.
7. Fix failures when the task authorizes implementation, then rerun the affected checks.

Never declare the block complete with a remaining failure. Never commit or push.
