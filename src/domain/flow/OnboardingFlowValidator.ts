import type { FlowValidationError } from './FlowValidationError';
import {
  StepKind,
  allStepKinds,
  type OnboardingStep,
} from './OnboardingStep';
import type { OnboardingStepID } from './OnboardingStepID';
import { SessionKey, allSessionKeys } from './SessionKey';
import { ValidatedFlow } from './ValidatedFlow';

export type FlowValidationResult =
  | { readonly ok: true; readonly value: ValidatedFlow }
  | { readonly ok: false; readonly error: FlowValidationError };

export class OnboardingFlowValidator {
  validate(steps: readonly OnboardingStep[]): FlowValidationResult {
    if (steps.length === 0) {
      return { ok: false, error: { kind: 'emptyFlow' } };
    }
    if (steps.length !== allStepKinds.length) {
      return {
        ok: false,
        error: {
          kind: 'unexpectedStepCount',
          expected: allStepKinds.length,
          actual: steps.length,
        },
      };
    }

    const stepIDs = new Set<OnboardingStepID>();
    const kinds = new Set<StepKind>();
    for (const step of steps) {
      if (stepIDs.has(step.id)) {
        return {
          ok: false,
          error: { kind: 'duplicateStepID', stepID: step.id },
        };
      }
      stepIDs.add(step.id);

      const kind = step.kind.type;
      if (kinds.has(kind)) {
        return {
          ok: false,
          error: { kind: 'duplicateStepKind', stepID: step.id },
        };
      }
      kinds.add(kind);
    }

    if (steps[0]?.kind.type !== StepKind.Welcome) {
      return { ok: false, error: { kind: 'welcomeMustBeFirst' } };
    }
    if (steps.at(-1)?.kind.type !== StepKind.CapacitySummary) {
      return { ok: false, error: { kind: 'summaryMustBeLast' } };
    }

    const available = new Set<SessionKey>();
    for (const step of steps) {
      const missing = sessionKeysRequiredBy(step.kind.type).filter(
        (key) => !available.has(key),
      );
      if (missing.length > 0) {
        return {
          ok: false,
          error: {
            kind: 'unsatisfiedRequirement',
            stepID: step.id,
            missing: new Set(missing),
          },
        };
      }
      for (const key of sessionKeysProducedBy(step.kind.type)) {
        available.add(key);
      }
    }

    return { ok: true, value: new ValidatedFlow(steps) };
  }
}

function sessionKeysProducedBy(kind: StepKind): readonly SessionKey[] {
  switch (kind) {
    case StepKind.TransportMode:
      return [SessionKey.TransportMode];
    case StepKind.EquipmentReadiness:
      return [SessionKey.EquipmentReadiness];
    case StepKind.ServiceArea:
      return [SessionKey.ServiceArea];
    case StepKind.WeeklyHours:
      return [SessionKey.WeeklyHours];
    case StepKind.Welcome:
    case StepKind.CapacitySummary:
      return [];
  }
}

function sessionKeysRequiredBy(kind: StepKind): readonly SessionKey[] {
  switch (kind) {
    case StepKind.EquipmentReadiness:
      return [SessionKey.TransportMode];
    case StepKind.CapacitySummary:
      return allSessionKeys;
    case StepKind.Welcome:
    case StepKind.TransportMode:
    case StepKind.ServiceArea:
    case StepKind.WeeklyHours:
      return [];
  }
}
