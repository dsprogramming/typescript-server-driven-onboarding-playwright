import type { OnboardingDefinition } from '../flow/OnboardingDefinition';

export interface OnboardingDefinitionProviding {
  definition(): Promise<OnboardingDefinition>;
}
