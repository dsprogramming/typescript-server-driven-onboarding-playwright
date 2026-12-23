# Threat model: RouteReady for the web

**Owner:** dsprogramming (repository owner)
**Last reviewed:** 2026-12-19
**Next review:** before a government deployment, and whenever a dependency, workflow, origin, or runtime data source changes

## What is exposed

RouteReady for the web is a public static site at <https://dsprogramming.github.io/typescript-server-driven-onboarding-playwright/>, built from a public GitHub repository by GitHub Actions.
It has no backend, authentication, persistence, analytics, or cookies.
The courier's answers live in page memory, and browser history entries carry only navigation metadata — a run token, index, screen, and completed flag — never answers, as [D3](PLAN.md#d3--browser-history-navigation) records.
The only runtime network request is the same-origin load of `flow.json` and `config.json`. The site has no runtime dependencies.
The repository also exposes its source, workflows, and the `dist` directory the deployment publishes.

## Assets

| Asset | Why it matters | Where it lives |
|---|---|---|
| The published site | A changed page could show a wrong plan or run code in a visitor's browser | GitHub Pages, deployed from `dist/` |
| The estimator's correctness | The weekly estimate is a planning aid; changed coefficients or copy mislead a courier | `public/flow.json`, `public/config.json`, `src/domain` |
| Source and workflow definitions | A change here decides what is built and published | GitHub repository, `.github/workflows` |
| The built artifact and its link to a commit | A consumer needs to know which commit and workflow produced the bytes | GitHub Actions, `dist/` |
| The dependency graph | A compromised package or action runs in CI or the build | `package.json`, `package-lock.json`, workflow `uses:` lines |

## Who might attack and how

| Attacker | Goal | Path they would try | Likelihood |
|---|---|---|---|
| External attacker | Run script in a visitor's browser | Find an HTML injection sink in the page or in configuration data | Low |
| Malicious dependency or a compromised package account | Run code in CI or ship code to visitors | Publish a new package version, or move an action tag | Medium |
| Contributor or compromised GitHub account | Change what is deployed | Push to `main`, edit a workflow, move a tag, or create a `v*` tag | Medium |
| Someone who can edit configuration data | Mislead the courier or inject markup | Change copy or option labels in `flow.json` or `config.json` | Low–medium |
| Availability attacker | Make the site unavailable | A GitHub Pages outage or loss of repository access | Low (accepted) |

## What protects it

| Control | What it stops | Where it is |
|---|---|---|
| Content Security Policy in the document | Injected script, external script or style, object embedding, base-URL hijack, and network destinations other than self | [`index.html`](../index.html) and [`design-kit/index.html`](../design-kit/index.html), `meta http-equiv="Content-Security-Policy"`; a unit test keeps both the same |
| Text-only rendering | XSS through configuration copy: the views create elements and assign `textContent`, not `innerHTML`, and there is no `eval` | `src/ui` |
| One validated definition with atomic fallback | A malformed or mismatched configuration cannot partially apply | `src/data`; decision [D6](PLAN.md#d6--atomic-definition-loading) |
| Zero runtime dependencies, exact-pinned development dependencies, and a committed lockfile installed with `npm ci` | A substituted runtime package and unpinned dependency drift | `package.json`, `package-lock.json`; decision [D13](PLAN.md#d13--dependencies) |
| Every action pinned to a full commit SHA, with weekly Dependabot updates | A moved action tag and stale pins | `.github/workflows/*.yml`, `.github/dependabot.yml` |
| Least-privilege tokens | An over-privileged workflow token | `permissions` in both workflows: `contents: read` at the top; Pages and `id-token` only where needed; the release-capable job has `contents: write` |
| The gates run before publishing | A broken or failing change reaches Pages | `ci.yml` and `deploy.yml` run `npm run verify` and `npm run test:e2e`; the `deploy` job needs `build` |
| Separate build and deploy jobs and the `github-pages` environment | Publishing an artifact before the gates and its upload have finished | `.github/workflows/deploy.yml`; decision [D20](PLAN.md#d20--continuous-integration-and-delivery) |
| Build provenance attestation for every file in `dist` | A substituted artifact cannot be tied to this repository and workflow; only the build job can write attestations | `.github/workflows/deploy.yml`; verification in [DELIVERY.md](DELIVERY.md#build-provenance) |

Configuration data is data, not code: `flow.json` and `config.json` are parsed as JSON, mapped into the closed domain types in `data`, and rendered with `textContent`.
The CSP's same-origin script and style rules are the last line if a rendering path ever writes markup.
The scanner in the test suite is a test-only dependency under [D21](PLAN.md#d21--accessibility-scanner-as-a-test-only-dependency) and does not reach the shipped bundle.

## What remains and who accepts it

| Risk | Why it is accepted | Owner | Revisit when |
|---|---|---|---|
| A repository writer can still change a workflow or push to `main` directly | The branch ruleset — pull request required, signed commits, the green gate — is a GitHub setting applied in the repository-readiness pass, not a file in this repository | Repository owner | The ruleset is enabled, and before any government deployment |
| A dependency or action can be compromised before it is reviewed | Exact pins, a committed lockfile, and weekly Dependabot updates bound the window; every pin is visible in review | Repository owner | A security advisory, a new dependency, or a new action |
| No `SECURITY.md` or private vulnerability reporting yet | Both are GitHub-side repository settings in the readiness pass; until then a report goes to the repository owner | Repository owner | Before any government deployment |
| GitHub Pages or the GitHub account is unavailable or lost | Accepted platform dependency; the source and the build are reproducible locally | Repository owner | A second host or a mirror is required |
