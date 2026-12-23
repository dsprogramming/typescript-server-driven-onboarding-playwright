# Architecture

## Source layers

The TypeScript source is split into four layers that mirror the iOS packages:

| Layer | Responsibility | May import | Must not import |
|---|---|---|---|
| `domain` | Value objects, flow validation, session state, parsing, exact decimals, and capacity | Its own files | `data`, `ui`, `composition`, packages, DOM, Node |
| `data` | Versioned DTOs, lossless JSON reading, wire mapping, definition validation, loading, and fallback | `domain` and its own files | `ui`, `composition` |
| `ui` | Design system, screens, view models, coordinator, navigation seam, history adapter | `domain` and its own files | `data`, `composition` |
| `composition` | The only concrete assembly of loaders, use cases, screens, and history | Every layer and its own files | Nothing above it |

`src/main.ts` is start-up only and may import `composition`; it must not become a second assembly point.
The design kit is a second page of the site, `design-kit/index.html`, with its own start-up file under `src/composition/designKit`; it shows the design system and starts no flow.
Tests live under `tests/` and may import the layer under test and test dependencies.

```text
src/main.ts
    │
    ▼
composition
    ├──▶ ui ───────▶ domain
    ├──▶ data ─────▶ domain
    └──▶ domain
```

`domain` has no dependency on the browser, the DOM, Node, configuration files, or the application lifecycle.
`data` cannot construct screens, and `ui` cannot decode transport payloads.

The domain, data, UI, and composition layers are complete, and the six steps and completion view run through the composition root.

## Configuration loading

1. The coordinator immediately installs a loading screen.
2. `data` fetches `flow.json` and `config.json` from the site concurrently.
3. A small JSON reader converts JSON number tokens directly to the exact decimal type, so no coefficient passes through binary floating point.
4. DTOs decode only inside `data`.
5. Mappers translate wire identifiers into domain values and value objects.
6. `OnboardingFlowValidator` checks completeness, uniqueness, lifecycle positions, and step prerequisites.
7. The flow and coefficients cross into the application together as one `OnboardingDefinition`.
8. Any loading, decoding, mapping, or validation failure replaces the entire definition with built-in values.

Atomic replacement prevents a valid flow from being paired with invalid or unrelated coefficients.
The compiled-in fallback cannot fail because a resource is missing.

## Domain model

The session contains only:

- `TransportMode`
- `EquipmentReadiness`
- `ServiceArea`
- `WeeklyHours`

`EquipmentReadiness` can only be created when every configured item for the selected transport is confirmed.
Selecting a different transport clears any existing readiness value.
`WeeklyHours` can only be created within the configured bounds.
`CapacityConfiguration` requires a positive base throughput and a positive multiplier for every selectable transport and area.
`CapacityInput` can only be created from a complete planning session.

The flow contract makes the dependency explicit:

```text
TransportMode ──▶ EquipmentReadiness

TransportMode ───────┐
EquipmentReadiness ──┤
ServiceArea ─────────┼──▶ CapacitySummary
WeeklyHours ─────────┘
```

`OnboardingFlow` is a synchronous value type.
It owns the cursor and the session, advances one step at a time, rewinds without discarding answers, moves to a visible history index, and restarts with an empty session.

The final estimate uses the exact decimal type until one floor operation produces a whole number of stops.

## Navigation and stale work

The coordinator owns the flow, the session answers, the screen identities, and navigation progress.
Each asynchronous load and each built screen receives an identity.
Only the active identity may replace the loading state, finish a step, or request navigation.
This protects against late responses, repeated actions, callbacks from screens the user has left, and stale browser history events.

Browser navigation belongs to a history seam with replace, push, go, and a `popstate` subscription; the concrete adapter wraps the browser's History API.
Screens never call `history` themselves.
The adapter reports the state now on top, including its index, so the coordinator can align its cursor.
Because browser history does not retain the old view objects the way a UIKit stack does, the coordinator rebuilds the screen for the shown step and hands it to a separate screen presenter.
That presenter is the only DOM-facing seam the coordinator needs.
It puts the screen into the document, starts it with an `AbortSignal` that it ends at the next screen, and moves the focus to the heading.
After the first screen it does that inside a short fade, which the browser may start one frame later; the callbacks of the earlier screen are inert by then.

Every step is drawn by one scaffold in `src/ui/scaffold`: it measures the window and the content, a pure function makes the plan, and the scaffold applies it before the browser paints.
The dependencies go one way: the views use the scaffold, and the scaffold uses the design system.
The complete design, including reload, Start over, completion, Forward, and Plan another week, is decision D3 in [PLAN.md](PLAN.md#d3--browser-history-navigation).

The views communicate with the coordinator through an output callback and a navigation request callback.
A screen identity captured by those callbacks is checked before they do anything.

## Completion

When the summary finishes, the coordinator replaces the current entry with the completion screen in the same run and reports the finished session to the application through `onFinish`.
While that run is completed, browser navigation cannot reopen a step: the screen stays on completion.
Plan another week restarts the flow with an empty session and a new run id.
Start over from the summary keeps the session and moves to the first step for review.

## Exact decimals

Browser numbers are binary floating point and can land a hair below a whole number that the shared configuration means exactly.
The domain therefore uses a finite decimal type made of a `BigInt` coefficient and a base-10 scale:

- parsing reads decimal text directly;
- multiplication keeps the exact coefficient and scale;
- one floor operation at the end produces the whole-stop result.

Configuration numbers never enter the `number` type.
Weekly-hours input is parsed into the same type after accepting a point or a comma.
A unit test with a known binary-floating-point trap proves the behavior.

## Engineering constitution

These are the stable boundaries for future changes.
The executable part is checked by `npm run check:boundaries`; judgement calls remain in review.

1. Dependencies follow the declared layer graph; cycles and upward imports are forbidden.
2. `domain` contains no DOM, browser, Node, or UI framework, and no loading, persistence, or networking implementation.
3. `ui` never imports `data` or `composition`.
4. `src/main.ts` contains start-up code only, and `composition` is the only concrete assembly point.
5. View models own screen state and intent methods, but never navigation, the coordinator, the flow, the session, or a loader.
6. Flow progression is synchronous and independent of the browser and of asynchronous loading.
7. Wire identifiers and JSON vocabulary stay inside `data`.
8. Fractional domain quantities use the exact decimal type; configuration maps cover every selectable value.
9. Domain values are immutable or expose only intent methods that preserve their invariants.
10. Product dependencies are enforced by the client: equipment requires transport, the summary requires every session value, and changing transport clears stale equipment readiness.
11. The application has zero runtime dependencies, and any development dependency is justified by a recorded decision.

## Enforcement

`scripts/check-boundaries.mjs` checks:

- `package.json` has no `dependencies`, `peerDependencies`, or `optionalDependencies`;
- source imports no package;
- each relative import stays inside the allowed layer direction;
- no raw wire identifier appears outside `data`;
- no browser or Node global appears in `domain`;
- a view model under `src/ui/viewModels/` does not import navigation, the coordinator, the flow, the session, or a definition loader;
- a file under `src/ui/design-system/` imports nothing from outside that folder, and one under `src/ui/scaffold/` imports only the design system and its own folder;
- a style sheet there holds no raw color, size, or duration, and names no custom property that nothing defines;
- a file under `src/ui/views/` creates and styles no element and writes no raw color or size, because a view only composes components;
- source files live under a known layer, the start-up file, or an ambient declaration.

The guard has a self-test that builds a deliberately broken tree and proves each class is detected.
The same layer and global rules are in ESLint so an editor can return them as the agent types.
The Stop hook runs the guard, and `npm run verify` runs it before lint, types, and tests.

The view-model ownership rule is enforced by the guard, so a screen-state model cannot grow navigation or loading responsibilities unnoticed.

## Deliberately absent abstractions

The following do not exist unless their revisit trigger in [PLAN.md](PLAN.md#5-deferred-work) fires:

- a generic HTTP client, endpoint hierarchy, retry policy, or network mocking layer in production;
- a persistence repository or state-restoration service;
- a dependency-injection container, service locator, or global application environment;
- an analytics pipeline or feature-specific event bus;
- a generic reducer or effect framework for the small screen state machines;
- a client-side router with URLs for steps;
- a production route optimizer or forecasting engine.
