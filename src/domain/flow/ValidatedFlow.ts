import type { FlowWarning } from './FlowWarning';
import type { OnboardingStep } from './OnboardingStep';

export class ValidatedFlow {
  readonly steps: readonly OnboardingStep[];
  readonly warnings: readonly FlowWarning[];

  constructor(
    steps: readonly OnboardingStep[],
    warnings: readonly FlowWarning[] = [],
  ) {
    this.steps = Object.freeze([...steps]);
    this.warnings = Object.freeze([...warnings]);
    Object.freeze(this);
  }

  prependWarnings(additional: readonly FlowWarning[]): ValidatedFlow {
    return new ValidatedFlow(this.steps, [...additional, ...this.warnings]);
  }
}
