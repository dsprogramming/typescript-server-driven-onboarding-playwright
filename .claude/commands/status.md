---
description: Report RouteReady web status, verification gaps, and the next concrete action
---

Report the current RouteReady for the web state factually.

1. Read the work blocks in `docs/PLAN.md` and their criteria in `docs/DEFINITION-OF-DONE.md`.
2. Inspect `git status --short`, `git log --oneline`, `package.json`, the source layers, tests, scripts, documents, and `.claude/`.
3. Run read-only or verification commands needed to distinguish implemented work from claims in documentation, including `npm run verify`.
4. Report:
   - the last complete block and any gaps;
   - the current or next block and its remaining criteria;
   - relevant decisions, deferred triggers, or product assumptions;
   - the exact first action.

Keep the result concise. Never change repository state merely to report status. Never commit or push.
