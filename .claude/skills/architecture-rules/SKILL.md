---
name: architecture-rules
description: Load before creating or moving a TypeScript type, changing imports, or altering a RouteReady web layer boundary.
---

# RouteReady web architecture rules

Full rationale: `AGENTS.md`, `docs/ARCHITECTURE.md`, and decisions D2 to D19 and D22 to D30 in `docs/PLAN.md`.

## Allowed imports

| Layer | May import | Must not import |
|---|---|---|
| `domain` | Its own files | `data`, `ui`, `composition`, packages, DOM, Node |
| `data` | `domain` and its own files | `ui`, `composition` |
| `ui` | `domain` and its own files | `data`, `composition` |
| `composition` | Every layer and its own files | Nothing above it |
| `src/main.ts` | `composition` | Every other layer |

If a type needs a forbidden import, move the responsibility instead of adding the dependency.
`npm run check:boundaries` enforces this graph, the zero-package rule, the raw-wire boundary, and domain purity.
ESLint enforces layer direction and restricted globals while editing.

## Code rules

1. Domain values validate themselves at construction and use closed typed values instead of wire strings.
   Domain option values use internal namespaced identifiers (for example `transport.car`); the wire spellings appear only in `data`.
2. Fractional hours, rates, and multipliers use the exact decimal type; binary floating point never touches a coefficient.
3. Configuration JSON numbers are read losslessly from their tokens inside `data`.
4. `OnboardingFlow` is a synchronous value type with no DOM, loading, or navigation dependency.
5. The coordinator owns the mutable flow, session answers, screen identities, and navigation progress.
6. View models receive input values, prefill values, and completion callbacks. They never receive the router, history adapter, coordinator, flow, session, or loader.
7. A screen never calls `history` or `pushState`; it reports an output or a navigation request.
8. User-facing text belongs in views or UI mappings; domain errors remain typed.
9. DTOs, versions, JSON keys, and wire-identifier mapping remain private to `data`.
10. Resource loading returns one complete definition or one complete fallback, never a mixed pair.
11. Equipment requirements cover every transport and contain non-empty unique items.
12. Changing transport invalidates equipment readiness, and the summary requires every session key.
13. No runtime dependencies are added silently; any development dependency needs a recorded decision and approval.

## Browser history rules

- History state carries navigation metadata only, never answers.
- A screen callback carries the screen identity it was built with; stale callbacks do nothing.
- `popstate` for another run is inert.
- Completion is immune to Back for the completed run.
- Start over keeps answers; Plan another week discards them and starts a new run.
- Reload starts at Welcome with no answers.

The full decision is D3 in `docs/PLAN.md`.

## Deliberately absent abstractions

Do not introduce a client-side URL router, a generic HTTP stack, a persistence layer, a service locator, a generic reducer framework, an analytics event bus, or a production forecasting engine before its trigger in `docs/PLAN.md` occurs.

## New-type checklist

- Correct owner according to `docs/ARCHITECTURE.md`.
- Closed union or value object unless identity and lifetime require a class.
- No browser or Node global in `domain`.
- Exact decimal for every fractional quantity.
- No raw wire identifier outside `data`.
- Validation at construction, or a factory that cannot return an invalid value.
- No already-existing type owns the responsibility.
