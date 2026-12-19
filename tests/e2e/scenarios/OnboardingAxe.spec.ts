import AxeBuilder from '@axe-core/playwright';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/OnboardingTest';
import {
  BundledOption,
  type OnboardingSteps,
} from '../steps/OnboardingSteps';

const WCAG_21_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function expectAccessible(
  onboarding: OnboardingSteps,
  screen: string,
): Promise<void> {
  await onboarding.expectStep(screen);
  const results = await new AxeBuilder({ page: onboarding.page })
    .withTags(WCAG_21_AA)
    .analyze();
  expect(results.violations, `${screen} must pass the axe audit`).toEqual([]);
}

test('every screen passes the WCAG 2.1 AA axe audit', async ({ onboarding }) => {
  await onboarding.launchTheApp();
  await expectAccessible(onboarding, AccessibilityID.screen.welcome);
  await onboarding.startPlanning();
  await expectAccessible(onboarding, AccessibilityID.screen.transportMode);
  await onboarding.chooseTransport(BundledOption.bicycle);
  await expectAccessible(
    onboarding,
    AccessibilityID.screen.equipmentReadiness,
  );
  await onboarding.confirmEveryEquipmentItem();
  await expectAccessible(onboarding, AccessibilityID.screen.serviceArea);
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await expectAccessible(onboarding, AccessibilityID.screen.weeklyHours);
  await onboarding.enterWeeklyHours('20');
  await expectAccessible(
    onboarding,
    AccessibilityID.screen.capacitySummary,
  );
  await onboarding.finishSetup();
  await expectAccessible(onboarding, AccessibilityID.screen.setupComplete);
});
