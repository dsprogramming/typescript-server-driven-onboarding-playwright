---
name: ci-delivery
description: Load before changing a GitHub Actions workflow, the Pages build, Playwright reports, or the release process.
---

# CI and delivery

The workflows call the repository's own npm scripts rather than restating their steps in YAML, so a green CI run means what a green local run means.
Decision D20 in `docs/PLAN.md` is the authority.

## Node and dependencies

- Node comes from `.nvmrc`.
- The lockfile is committed; CI runs `npm ci`.
- Action majors are pinned and must be checked against the current releases when a workflow is changed.

The majors recorded when the workflows were first written are:

- `actions/checkout@v7`
- `actions/setup-node@v6`
- `actions/upload-artifact@v7`
- `actions/configure-pages@v6`
- `actions/upload-pages-artifact@v5`
- `actions/deploy-pages@v5`

## CI

`.github/workflows/ci.yml` runs on every push to `main`, every pull request, and `workflow_dispatch`.
It installs from the lockfile and runs `npm run verify`.

Once Block 5 adds the Playwright suite, CI:

- builds the site once and serves it with `vite preview` for the end-to-end job;
- runs the suite in Chromium, Firefox, and WebKit, plus the phone viewport;
- retries a failed test once in CI only and makes the retry visible in the report;
- uploads the HTML report, traces, screenshots, and videos whatever the result.

## Pages

`.github/workflows/deploy.yml` is added by Block 8.
It runs the same gate on a version tag and on manual dispatch and publishes the built site with the pages actions only after the gate passes.
A version tag also publishes a GitHub release whose notes are that version's section of `CHANGELOG.md`; relative links are rewritten to the tag.
A failed gate publishes nothing.

Vite's `base` must match the repository name, and the built page must load from that path.

## Release commands

The agent never commits, tags, pushes, or dispatches a workflow.
`/release-check` prints the commands for the person.
The tag push is what starts the release pipeline.

## Checks

- `npm run verify` is the fast gate.
- `npm run test:e2e` is the browser gate.
- Compare any count quoted in README or TESTING.md with the latest runs.
