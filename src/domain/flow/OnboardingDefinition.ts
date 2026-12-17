import type { OnboardingConfig } from '../models/OnboardingConfig';
import type { ValidatedFlow } from './ValidatedFlow';

export class OnboardingDefinition {
  readonly flow: ValidatedFlow;
  readonly config: OnboardingConfig;

  constructor(flow: ValidatedFlow, config: OnboardingConfig) {
    this.flow = flow;
    this.config = config;
    Object.freeze(this);
  }
}
