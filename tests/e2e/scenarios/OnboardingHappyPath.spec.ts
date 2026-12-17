import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { test } from '../base/OnboardingTest';
import { BundledOption } from '../steps/OnboardingSteps';

test.describe('Onboarding happy path', () => {
  test('builds a plan from Welcome to summary', async ({ onboarding }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');

    // 20 hours × 2.4 stops per hour × 0.85 for a bicycle × 1.2 in the city center = 48.96, rounded down once.
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );
  });

  test('finishing setup shows the completed plan', async ({ onboarding }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');
    await onboarding.finishSetup();

    await onboarding.expectStep(AccessibilityID.screen.setupComplete);
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.setupComplete,
    );
    await onboarding.expectNoSecondaryAction(
      AccessibilityID.screen.setupComplete,
    );
  });
});
