# Delivery

This document is the runbook for CI, reports, GitHub Pages, and releases.
The design behind it is decision [D20](PLAN.md#d20--continuous-integration-and-delivery); this page says how to operate it.

## 1. The pipeline at a glance

```mermaid
flowchart LR
    push["Push to main<br/>or pull request"] --> ci["CI workflow"]
    ci --> verify["verify<br/>fast gate"]
    ci --> e2e["end-to-end<br/>Chromium · Firefox · WebKit · phone"]
    e2e --> report["Playwright report<br/>artifact"]

    tag["Tag v*<br/>or manual dispatch"] --> build["Deploy workflow: build<br/>verify + end-to-end + Pages artifact"]
    build --> deploy["deploy<br/>GitHub Pages"]
    deploy --> release["Tag only:<br/>GitHub release from CHANGELOG"]
```

| Workflow | Trigger | Jobs | Publishes |
|---|---|---|---|
| [`ci.yml`](../.github/workflows/ci.yml) | Push to `main`, pull requests, manual dispatch | `verify`, `end-to-end` | Report artifact only |
| [`deploy.yml`](../.github/workflows/deploy.yml) | `v*` tags, manual dispatch | `build`, `deploy` | Pages; a GitHub release on a tag |

The CI workflow's `verify` job runs `npm run verify`; its `end-to-end` job installs the browsers and runs `npm run test:e2e`.
The deploy workflow's `build` job runs both gates again before it uploads the Pages artifact.
A failed gate stops before any Pages publish or release.

The workflows call the repository's own scripts rather than restating the steps, so a green CI run means what a green local run means.
Every action is pinned to the full commit SHA of its release, with the major version in a comment (`uses: actions/checkout@<sha> # v7`).
`.github/dependabot.yml` asks Dependabot for weekly `github-actions` and npm updates, grouping npm development dependencies into one pull request.
Resolve an action tag to its commit with `gh api repos/actions/checkout/commits/v7 --jq .sha`.

### Permissions and artifacts

- The CI workflow has `contents: read`.
- The deploy workflow has `contents: read`, `pages: write`, and `id-token: write`.
- The deploy job additionally has `contents: write` so a tag can create a GitHub release.
- The Pages deployment uses the `github-pages` environment and its URL.
- The Playwright report is uploaded as `playwright-report` in CI and `release-playwright-report` in the deploy workflow.
- The Pages artifact is uploaded only after both gates pass.

### Build provenance

After both gates pass, the build job runs [`actions/attest-build-provenance`](https://github.com/actions/attest-build-provenance) pinned to the commit SHA of v4.2.2 with `subject-path: dist/**`.
The attestation records the repository, commit, and workflow that built each file and is stored in GitHub's attestation store for this repository.
Only the build job has `attestations: write`; it also has the `artifact-metadata: write` permission the action asks for.

Verify a built or downloaded file with:

```bash
gh attestation verify <file> -R dsprogramming/typescript-server-driven-onboarding-playwright
```

The command fails unless the file's digest has a valid attestation for this repository.

### Why the build and deploy jobs are separate

The first manual deployment showed that `deploy-pages` could query the workflow run's artifact list before the freshly uploaded `github-pages` artifact was visible.
The deployment then reported `Found 0 artifact(s)` even though the upload had succeeded.
Splitting the build and deploy into two jobs gives the artifact time to be indexed and is the pattern GitHub's Pages starter workflow uses.
The first run of the split workflow passed: [run `50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119).

## 2. Results and reports

| Where | Artifact or path | How to open it |
|---|---|---|
| Local run | `playwright-report/index.html` | `npx playwright show-report` |
| CI | `playwright-report` workflow artifact | GitHub Actions → the run → Artifacts → download and unzip |
| Pages deployment run | `release-playwright-report` workflow artifact | The same way, from the Deploy workflow run |
| Traces | Inside the HTML report | Open the report and select a failed or traced test |
| Screenshots and videos | `test-results/` and the report | Open the failed test's entry |

The CI workflow uploads the report and failure artifacts whatever the test result, and keeps them for 30 days.
The report is not committed and is not published to GitHub Pages.

Open the latest CI report from the terminal:

```bash
gh run list --workflow ci.yml --limit 3
```

```bash
gh run download <run-id> -n playwright-report
```

Then open the downloaded `index.html`.

A failed CI run gives you:

- the failing test name and the browser project;
- the HTML report with the trace, screenshots, and video where recorded;
- one retry in CI, so a test that passes on retry is visible as flaky in the report;
- a local rerun with `npm run test:e2e -- --project=<name> tests/e2e/scenarios/<file>`.

## 3. First-time GitHub setup

These are the repository-level actions a new fork or a new project needs.
They are run by the person, one change per command; the repository cannot configure its own environment protection from inside the tracked files.

Create the repository and push the first commit:

```bash
gh repo create dsprogramming/typescript-server-driven-onboarding-playwright --public
```

```bash
git remote add origin git@github.com:dsprogramming/typescript-server-driven-onboarding-playwright.git
```

```bash
git push -u origin main
```

Enable GitHub Pages with GitHub Actions as the source:

```bash
gh api --method POST repos/dsprogramming/typescript-server-driven-onboarding-playwright/pages -f build_type=workflow
```

Allow the release tag pattern in the `github-pages` environment:

```bash
gh api --method POST repos/dsprogramming/typescript-server-driven-onboarding-playwright/environments/github-pages/deployment-branch-policies -f name='v*' -f type=tag
```

Confirm the policies:

```bash
gh api repos/dsprogramming/typescript-server-driven-onboarding-playwright/environments/github-pages/deployment-branch-policies
```

The current repository has both policies: `main` as a branch and `v*` as a tag.
A tag deployment fails with `Tag "v..." is not allowed to deploy to github-pages due to environment protection rules` until the tag rule exists.
That was the only setup issue the first tag run met.

Run the first deployment manually:

```bash
gh workflow run deploy.yml --ref main
```

Watch runs and read failures:

```bash
gh run list --workflow deploy.yml --limit 5
```

```bash
gh run watch <run-id>
```

```bash
gh run view <run-id> --log-failed
```

## 4. Release

**Current release:** [`v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1), published on 2026-12-17.
Its notes come from the `[0.0.1]` section of [CHANGELOG.md](../CHANGELOG.md).

### Checklist

1. The version in `package.json` and `package-lock.json` matches the release.
2. `CHANGELOG.md` has the matching release section.
3. `npm run verify` passes.
4. `npm run test:e2e` passes in all four projects.
5. CI is green on the exact commit being tagged.
6. A local audit finds no obsolete product names or unrelated concepts.
7. The final diff is reviewed.

The same checklist is the [`/release-check`](../.claude/commands/release-check.md) command.

### Create a release

Push the exact commit first, then wait for CI on it:

```bash
git push origin main
```

```bash
gh run watch <ci-run-id>
```

After CI is green, create and push the annotated tag:

```bash
git tag -a v0.0.1 -m "RouteReady for the web 0.0.1"
```

```bash
git push origin v0.0.1
```

The tag triggers `deploy.yml`, which reruns both gates, deploys the tagged site, and creates the GitHub release from the matching changelog section.
Relative links in that section are rewritten to the tag, so the release notes point at the exact version.
The release-notes helper is covered by 5 unit tests in [`tests/unit/scripts/ReleaseNotes.test.ts`](../tests/unit/scripts/ReleaseNotes.test.ts).

To deploy the default branch without creating a release:

```bash
gh workflow run deploy.yml --ref main
```

To check the release after it is created:

```bash
gh release view v0.0.1
```

## 5. Evidence for v0.0.1

- CI run [`50084097702`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50084097702): both jobs passed on the release-preparation commit `2740980`.
- Manual deploy run [`50081805119`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50081805119): both jobs passed.
- Tag deploy run [`50085488200`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/actions/runs/50085488200): passed after the `v*` tag policy was added; its build job ran `npm run verify` and `npm run test:e2e` before the site and release were published.
- GitHub release: [`v0.0.1`](https://github.com/dsprogramming/typescript-server-driven-onboarding-playwright/releases/tag/v0.0.1).
- Live site: <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/>.

## 6. Troubleshooting

| Symptom | Check or fix |
|---|---|
| Pages URL is 404 | The deploy job failed, Pages is not enabled, or the environment policy rejected the run |
| `Tag "v..." is not allowed` | Add the `v*` tag rule to the `github-pages` environment |
| `No artifacts named "github-pages"` | The build job failed or the artifact was not visible; keep build and deploy separate |
| Release not created | The ref must be a `v*` tag, the `CHANGELOG.md` section must match, and the job needs `contents: write` |
| Browser job fails only in CI | The browser install or Linux dependencies; use `npx playwright install --with-deps` |
| Test is flaky | Check the retry and the trace in the report; fix the test, do not add a fixed wait |
| Release notes are empty | Check `scripts/release-notes.ts` and the `## [x.y.z]` section in `CHANGELOG.md` |
