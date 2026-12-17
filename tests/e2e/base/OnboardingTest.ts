import { test as base } from '@playwright/test';
import { OnboardingSteps } from '../steps/OnboardingSteps';

export interface OnboardingFixtures {
  readonly onboarding: OnboardingSteps;
}

export const test = base.extend<OnboardingFixtures>({
  onboarding: async ({ page }, use) => {
    await use(new OnboardingSteps(page));
  },
});

export { expect } from '@playwright/test';
