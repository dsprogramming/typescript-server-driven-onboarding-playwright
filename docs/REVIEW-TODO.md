# Review follow-up tasks

This backlog records the findings of the government-readiness review of 2026-12-19 (R1–R4) and the follow-ups found while releasing v0.0.2 (R5–R7). It exists so the findings survive the conversation that produced them.

Each task is independently shippable. Run one with `/fix-review R1`, run `/fix-review` with no argument to take the first open task in this table, or run `/fix-review all` to work through the highest remaining severity group in one pass.

A group is meant to become one commit, so a group run stops at the end of its severity rather than continuing into the next one.

Severity means: **Blocker** prevents showing the project as ready for a government project, **Serious** is what a careful reviewer will notice, and **Minor** is worth doing but blocks nothing.

| ID | Task | Severity | Status |
|---|---|---|---|
| R1 | Put the data policy and a Bash sandbox into the agent rules | Blocker | Done |
| R2 | Audit accessibility with axe on every screen | Serious | Done |
| R3 | Add a Content Security Policy and a threat model | Minor | Done |
| R4 | Attest the provenance of the built site | Minor | Done |
| R5 | Grant `pages: write` only to the deploy job | Minor | Open |
| R6 | Fix the failing Dependabot dev-dependencies update | Serious | Open |
| R7 | Apply the repository security settings and add `SECURITY.md` | Serious | Deferred |

---

## R1 — Put the data policy and a Bash sandbox into the agent rules

**Problem.** The workspace has permissions, hooks, and tests for those hooks, but no section says what data may reach the model provider. Bash is also not sandboxed: the allow list permits `npm run`, which executes a script the agent could have added to `package.json`.

**Why it matters.** Both are government-readiness blockers. Everything the agent reads is sent to the model provider, and an allow list is not an isolation boundary when the commands it permits run editable code. Secret reads are denied by rules and a command guard, not at the operating-system boundary.

**Acceptance.**

- `AGENTS.md` has the Data section: what may not reach the model provider, synthetic test data, the sensitive-data contract and its decision record, the deny entries for secret reads, and the stop-and-rotate rule.
- `.claude/settings.json` enables the Bash sandbox in strict mode with `failIfUnavailable`, an allow list limited to `registry.npmjs.org`, and the filesystem exceptions recorded with reasons.
- `docs/AI-WORKFLOW.md` names what the sandbox closes: an allowed `npm run` runs a script the agent could have edited.
- `npm run test:hooks` and `npm run verify` pass with the sandbox enabled.
- `npx playwright install` remains a command the person runs outside the session; browser downloads do not widen the allow list.
- A network request from an allowed command in the session is refused.

**Verification.** `npm run test:hooks`, `npm run verify`; in a Claude Code session, run an allowed command that reaches a host outside the allow list and see the request refused.

**Resolution.** [AGENTS.md](../AGENTS.md) carries the Data and Sandbox sections, and `.claude/settings.json` enables the strict Bash sandbox with `registry.npmjs.org` as the only allowed host, `~/.npm` and localhost binding as the recorded exceptions, and no excluded command. [AI-WORKFLOW.md](AI-WORKFLOW.md#7-what-the-sandbox-closes) says what it closes, including that an allowed `npm run` executes editable scripts. The hook self-test now reads the settings and fails when those switches drift.

---

## R2 — Audit accessibility with axe on every screen

**Problem.** The Playwright suite covers behavior and accessibility mechanics such as focus and zoom, but it never runs an accessibility scanner. The README's known gaps say so, and no `@axe-core/playwright` dependency is recorded.

**Why it matters.** Government services are held to WCAG 2.1 level AA, and contrast, names, roles, and landmarks can regress without any functional test failing.

**Acceptance.**

- `docs/PLAN.md` records the test-only `@axe-core/playwright` dev dependency: it does not reach the shipped bundle, so the zero-runtime-dependency rule still holds.
- A new scenario walks the six steps and the completion screen and at every screen runs `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()` and asserts an empty `violations` array.
- Violations found in `src/ui` are fixed.
- The scenario passes in Chromium, Firefox, WebKit, and the phone project.
- `npm run test:e2e` passes and the run count in README is updated; the known-gap row about having no scanner is removed or rewritten.

**Verification.** `npm run verify`, `npm run test:e2e`.

**Resolution.** Decision [D21](PLAN.md#d21--accessibility-scanner-as-a-test-only-dependency) records `@axe-core/playwright` as a test-only dependency. `tests/e2e/scenarios/OnboardingAxe.spec.ts` audits every step and the completion screen with the WCAG 2.1 AA tags in all four projects. The run found and the stylesheet fixed low-contrast secondary text and the primary button; the README and testing document describe the audit and the updated run count.

---

## R3 — Add a Content Security Policy and a threat model

**Problem.** The site ships without a Content Security Policy, and no threat model describes what can go wrong. GitHub Pages sets no response headers, so a policy has to live in `index.html`.

**Why it matters.** The site is public and loads configuration data. A single injected script would run with the page's origin, and nothing written yet sets out the threats from dependency substitution, workflow substitution, or configuration data.

**Acceptance.**

- `index.html` contains `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'">`.
- After `npm run build`, the built site works and the browser console shows no CSP violations.
- `docs/THREAT-MODEL.md` covers the static site with no backend or personal data, the threats of dependency substitution, workflow substitution, and XSS through configuration data, and what closes each.

**Verification.** `npm run build`, preview the built site and read the console, then `npm run test:e2e`.

**Resolution.** [index.html](../index.html) carries the meta Content Security Policy, and the built site loads in Chromium with no console or CSP violations. [THREAT-MODEL.md](THREAT-MODEL.md) records the assets, attackers, controls, and remaining risks in the handbook template.

---

## R4 — Attest the provenance of the built site

**Problem.** `deploy.yml` publishes `dist` to Pages with no attestation; nothing links the deployed artifact to the workflow run and commit that built it.

**Why it matters.** A consumer cannot verify that the deployed bytes came from the reviewed commit and workflow, so a substituted deployment cannot be told apart from the real build.

**Acceptance.**

- The deploy workflow attests the `dist` directory with `actions/attest-build-provenance` pinned to a commit SHA, after the build.
- `attestations: write` is granted only to the job that runs the attestation, not to the whole workflow.
- `docs/DELIVERY.md` explains how to verify an attestation: `gh attestation verify <file> -R dsprogramming/typescript-server-driven-onboarding-playwright`.

**Verification.** Read the workflow; run the verification command on an attested release artifact from GitHub Actions.

**Resolution.** The `build` job in [deploy.yml](../.github/workflows/deploy.yml) now attests `dist/**` with `actions/attest-build-provenance` pinned to v4.2.2, and grants `attestations: write` only to that job. [DELIVERY.md](DELIVERY.md#build-provenance) explains the `gh attestation verify` command, and the threat model records the control.

## R5 — Grant `pages: write` only to the deploy job

**Problem.** In [deploy.yml](../.github/workflows/deploy.yml) the workflow-level `permissions` block and the `build` job both grant `pages: write`, although only the `deploy` job publishes to Pages.

**Why it matters.** The `build` job runs `npm ci`, the tests and third-party code, so a compromised dependency there could publish to Pages; least privilege keeps that write in the one job that needs it.

**Acceptance.**

- The workflow-level block grants only `contents: read`.
- The `build` job keeps `contents: read`, `id-token: write`, `attestations: write` and `artifact-metadata: write`, without `pages: write`.
- The `deploy` job alone has `pages: write` and `id-token: write`.

**Verification.** Read the workflow; run `gh workflow run deploy.yml --ref main` and check that both jobs pass.

## R6 — Fix the failing Dependabot dev-dependencies update

**Problem.** The Dependabot pull request that bumps the dev-dependencies group fails CI, so the update cannot be merged.

**Why it matters.** An update that stays red blocks every later dev-dependency update in the same group, and the pinned tools age without review.

**Acceptance.**

- The cause of the CI failure is found in the run log and recorded here.
- The code or configuration is fixed so the bumped versions pass `npm run verify` and `npm run test:e2e`, or a version is held back with a reason in `.github/dependabot.yml`.
- The pull request is merged or closed with a comment that says why.

**Verification.** CI is green on the Dependabot branch, or the held-back version and its reason are in the Dependabot configuration.

## R7 — Apply the repository security settings and add `SECURITY.md`

**Problem.** The repository has no `SECURITY.md`, no ruleset that requires the CI gate on `main`, and no record that Dependabot alerts, secret scanning and private vulnerability reporting are on.

**Why it matters.** Without them a direct push can skip CI, and a reporter has no private channel; a reviewer reads both as missing controls.

**Acceptance.**

- `SECURITY.md` says how to report a vulnerability privately and which versions are supported.
- A branch ruleset on `main` requires the CI gate, blocks force pushes and deletion, and requires a pull request.
- Dependabot alerts, secret scanning with push protection and private vulnerability reporting are on.

**Verification.** Read `SECURITY.md`; check the ruleset and the security settings with `gh api` GET requests.

Deferred by the owner's decision: the GitHub settings are applied later, together with the other repositories.
