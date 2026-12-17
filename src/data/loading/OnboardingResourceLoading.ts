import type { OnboardingResource } from './OnboardingResource';

export interface OnboardingResourceLoading {
  load(resource: OnboardingResource): Promise<string>;
}
