---
description: Compare the RouteReady web behavior table with the iOS specification and report every gap
---

Check parity with the RouteReady iOS app at tag `v0.0.2`.

1. Read the web behavior table in `docs/TESTING.md`.
2. Locate the iOS `docs/TESTING.md` at tag `v0.0.2`:
   - if a sibling checkout exists at `../RouteReady`, read it read-only with `git -C ../RouteReady show v0.0.2:docs/TESTING.md`;
   - otherwise ask the person for the file and stop.
3. Compare every B1 to B19 row:
   - the ID and behavior,
   - the web unit test or a recorded dash,
   - the web end-to-end scenario or a recorded dash.
4. Check the deliberate differences against D3, D17, D19, and D21:
   - B17 is the browser-history adapter,
   - B18 is Playwright request interception,
   - B15 is 200-percent zoom and a 320-pixel viewport,
   - B19 is the axe WCAG 2.1 AA scan.
5. Check `docs/CONFIGURATION.md` against the iOS contract and the two JSON resources.
6. Report `ID | iOS | web | status`, then a list of gaps with the smallest fix.

Use the `parity-auditor` agent for a fresh review when available.
Do not edit files from this command. Never commit or push.
