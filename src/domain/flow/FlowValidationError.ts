import type { OnboardingStepID } from './OnboardingStepID';
import type { SessionKey } from './SessionKey';

export type FlowValidationError =
  | { readonly kind: 'emptyFlow' }
  | {
      readonly kind: 'unexpectedStepCount';
      readonly expected: number;
      readonly actual: number;
    }
  | {
      readonly kind: 'duplicateStepID';
      readonly stepID: OnboardingStepID;
    }
  | {
      readonly kind: 'duplicateStepKind';
      readonly stepID: OnboardingStepID;
    }
  | { readonly kind: 'welcomeMustBeFirst' }
  | { readonly kind: 'summaryMustBeLast' }
  | {
      readonly kind: 'unsatisfiedRequirement';
      readonly stepID: OnboardingStepID;
      readonly missing: ReadonlySet<SessionKey>;
    };
