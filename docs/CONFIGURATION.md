# Configuration

The web app uses the same versioned configuration contract as the iOS app at tag `v0.0.1`.
Two static files, `flow.json` and `config.json`, are deployed with the site and fetched at start-up.
There is no backend and no credentials.

A production source should deliver both sections in one revisioned response so flow and configuration cannot be paired across versions.
Until that exists, one site deployment carries both files and atomic fallback covers a partial failure.

## Flow resource

`flow.json` declares a contract version and ordered steps:

```json
{
  "version": 1,
  "steps": [
    { "id": "welcome", "type": "welcome" },
    {
      "id": "transport",
      "type": "transport_mode",
      "options": ["bicycle", "scooter", "car"]
    },
    { "id": "equipment", "type": "equipment_readiness" },
    {
      "id": "area",
      "type": "service_area",
      "options": ["city_center", "residential", "mixed"]
    },
    { "id": "availability", "type": "weekly_hours" },
    { "id": "plan", "type": "capacity_summary" }
  ]
}
```

Unknown option identifiers are ignored.
A selection step with no recognized options is dropped and reported as a warning.
The resulting flow must contain one of every supported step kind, use unique IDs, start with Welcome, end with the plan, place equipment readiness after transport selection, and satisfy the summary prerequisites.

## Product configuration

`config.json` provides input limits and capacity coefficients:

```json
{
  "version": 1,
  "weeklyHours": { "minimum": 5, "maximum": 60 },
  "equipmentRequirements": {
    "bicycle": [
      "insulated_delivery_bag",
      "phone_mount",
      "protective_helmet",
      "reflective_gear"
    ],
    "scooter": [
      "insulated_delivery_bag",
      "phone_mount",
      "protective_helmet"
    ],
    "car": [
      "insulated_delivery_bag",
      "phone_mount",
      "vehicle_documents"
    ]
  },
  "capacity": {
    "baseStopsPerHour": 2.4,
    "transportMultipliers": {
      "bicycle": 0.85,
      "scooter": 1.05,
      "car": 1.15
    },
    "areaMultipliers": {
      "city_center": 1.2,
      "residential": 0.9,
      "mixed": 1.0
    }
  }
}
```

All bounds and coefficients must be positive.
Equipment requirements and multiplier maps must cover every transport mode.
Each transport must have at least one unique equipment item.

Unknown transport and service-area identifiers are ignored, so completeness stays a decision of the domain values that consume the map.
An unknown equipment identifier is instead a mapping failure, because ignoring it would drop a requirement the courier is supposed to confirm.
Two identifiers that translate to the same domain value are a mapping failure and therefore produce the built-in fallback rather than a silently overwritten entry.

The JSON numbers in this file are read from their tokens directly into the exact decimal type, as decision D9 records.
No coefficient is converted through JavaScript's `number`.

## Core rules

- Welcome is first and the capacity summary is last.
- Equipment readiness requires a selected transport.
- Changing transport clears equipment readiness.
- Continue is withheld until a choice is selected or every required item is confirmed.
- Weekly hours accept a point or a comma and must stay within the configured bounds.
- The estimate is weekly hours × base stops per hour × transport multiplier × area multiplier, rounded down once.
- Flow and product configuration become one validated definition; any failure replaces both sections with the built-in definition.

## Overrides for automation

The web counterpart of iOS decision D17 is Playwright request interception.
A test that needs another configuration calls `page.route` for `flow.json`, `config.json`, or both and fulfills the request with a fixture under `tests/e2e/fixtures/`.

The fixture text then passes through the same parsing, mapping, validation, and atomic fallback as a deployed file.
A fixture can exercise a rule but cannot bypass one.
The production source contains no override environment variable, query parameter, or debug branch.

The iOS fixtures remain the reference:

| Fixture | Section | What it changes | Used by |
|---|---|---|---|
| `flow-area-first.json` | flow | Service area before transport | B2 |
| `flow-unsupported-version.json` | flow | Contract version 2, which the client rejects | B4, together with `config-narrow-hours.json`, to prove the valid section is discarded too |
| `config-narrow-hours.json` | config | At most 10 hours, one equipment item each, every coefficient 1 | B9, B10 |

## Remote source extension

To load live configuration later, expose one revisioned server document containing `flow` and `config`, map both sections into one `OnboardingDefinition`, and inject the provider at the composition root.
HTTP details, caching, authentication, and retries remain outside `domain` and `ui`, and the reuse trigger is recorded in [PLAN.md](PLAN.md#5-deferred-work).
