import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ConfigurationFixture } from '../base/ConfigurationFixture';
import { test } from '../base/OnboardingTest';
import { BundledOption } from '../steps/OnboardingSteps';

test.describe('Onboarding configuration', () => {
  test('a configuration can reorder the middle steps', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp([
      ConfigurationFixture.AreaFirstFlow,
    ]);
    await onboarding.startPlanning();

    await onboarding.expectStep(AccessibilityID.screen.serviceArea);
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.enterWeeklyHours('20');

    // 20 hours × 2.4 stops per hour × 0.85 for a bicycle × 1.2 in the city center = 48.96, rounded down once.
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );
  });

  test('an unsupported flow discards the whole configuration', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp([
      ConfigurationFixture.UnsupportedFlowVersion,
      ConfigurationFixture.NarrowWeeklyHours,
    ]);
    await onboarding.startPlanning();

    // The broken flow restores all six steps; 20 hours is rejected by the narrow
    // configuration alone, so accepting it proves both sections fell back together.
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');

    // The built-in coefficients: 20 × 2.4 × 0.85 × 1.2 = 48.96, rounded down once.
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );
  });

  test('configured hour bounds apply to the weekly-hours step', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp([
      ConfigurationFixture.NarrowWeeklyHours,
    ]);
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);

    await onboarding.enterWeeklyHours('20');
    await onboarding.expectStep(AccessibilityID.screen.weeklyHours);
    await onboarding.replaceWeeklyHours('10');

    // 10 hours × 2 stops per hour, with every multiplier at 1 in this configuration.
    await onboarding.expectEstimatedStops(
      20,
      AccessibilityID.screen.capacitySummary,
    );
  });
});
