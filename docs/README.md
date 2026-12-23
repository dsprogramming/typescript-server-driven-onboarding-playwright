# Documentation index

Ten documents, including this one. Each answers a different question, and none repeats another.

Start with whichever question you actually have.

## Where to start

| If you want to know | Read |
|---|---|
| Why a choice was made the way it was | [PLAN.md](PLAN.md#1-decisions) |
| What a layer may import, and what the domain may not touch | [ARCHITECTURE.md](ARCHITECTURE.md) |
| What a configuration file is allowed to say | [CONFIGURATION.md](CONFIGURATION.md) |
| Which test proves a behavior, and how to run each suite | [TESTING.md](TESTING.md) |
| What has to be true before work is called done | [DEFINITION-OF-DONE.md](DEFINITION-OF-DONE.md) |
| How the agent workspace and the scripts fit together | [AI-WORKFLOW.md](AI-WORKFLOW.md) |
| How CI, reports, Pages, and releases are operated | [DELIVERY.md](DELIVERY.md) |
| What a review found, and whether it was closed | [REVIEW-TODO.md](REVIEW-TODO.md) |
| What can go wrong on the public site, and what protects it | [THREAT-MODEL.md](THREAT-MODEL.md) |

The product overview, the Playwright framework, and the quick start live in the [repository README](../README.md).
The rules an agent has to follow live in [AGENTS.md](../AGENTS.md).
The iOS app at [tag `v0.0.2`](https://github.com/dsprogramming/swiftui-uikit-server-driven-onboarding-claude-code/tree/v0.0.2) is the behavioral specification.

## The documents

### [PLAN.md](PLAN.md)

The record of what was decided and why, so a later change cannot silently replace an earlier trade-off.

- [1. Decisions](PLAN.md#1-decisions) — D1 to D30, from the language and layers to browser history, Playwright, delivery, the test-only accessibility scanner, and design 5.0
- [2. Configuration contract](PLAN.md#2-configuration-contract) — the shared iOS contract and its web delivery
- [3. Test strategy](PLAN.md#3-test-strategy) — each risk paired with the verification that covers it
- [4. Work blocks](PLAN.md#4-work-blocks) — Blocks 0 to 11 and their state
- [5. Deferred work](PLAN.md#5-deferred-work) — items that stay out until their trigger fires
- [6. Product assumptions](PLAN.md#6-product-assumptions) — the working assumptions behind the estimate

### [ARCHITECTURE.md](ARCHITECTURE.md)

The layer graph, the runtime flow through the coordinator and history adapter, and the engineering constitution whose rules are enforced by scripts, ESLint, and review.

### [CONFIGURATION.md](CONFIGURATION.md)

The fields, validation rules, atomic fallback, and Playwright interception that make the configuration contract browser-ready.

### [TESTING.md](TESTING.md)

The test layers, a table that maps every product behavior B1 to B19 to its web tests, the configuration fixtures, and the commands that run each suite.

### [DEFINITION-OF-DONE.md](DEFINITION-OF-DONE.md)

The global criteria that apply to every change, followed by a checklist for each work block.

### [AI-WORKFLOW.md](AI-WORKFLOW.md)

How project instructions, skills, agents, commands, hooks, permissions, and verification scripts relate, and why each hook is attached to the event it is attached to.

### [DELIVERY.md](DELIVERY.md)

The runbook for the CI and deploy workflows, where the Playwright reports are, the first-time GitHub Pages setup, the release steps, the v0.0.2 evidence, and troubleshooting.

### [REVIEW-TODO.md](REVIEW-TODO.md)

The backlog of government-readiness review findings, each with a severity, acceptance criteria, and its resolution. It exists so findings survive the conversation that produced them.

### [THREAT-MODEL.md](THREAT-MODEL.md)

The one-page threat model for the public static site: what is exposed, the assets, who might attack and how, the controls in place, and the risks the repository owner accepts.
