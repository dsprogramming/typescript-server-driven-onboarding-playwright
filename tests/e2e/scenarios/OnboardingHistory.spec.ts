import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { test } from '../base/OnboardingTest';
import { BundledOption } from '../steps/OnboardingSteps';

test.describe('Onboarding history', () => {
  test('browser Back keeps an earlier answer available', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.scooter);
    await onboarding.expectStep(AccessibilityID.screen.equipmentReadiness);

    await onboarding.goBack();

    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.transportMode,
    );
    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.transportMode,
    );
  });

  test('starting over keeps earlier answers for review', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');

    await onboarding.startOver();
    await onboarding.expectStep(AccessibilityID.screen.welcome);
    await onboarding.expectFocusedScreen(AccessibilityID.screen.welcome);
    await onboarding.startPlanning();
    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.transportMode,
    );

    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.transportMode,
    );
  });

  test('planning another week starts with no answers', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.car);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.residential);
    await onboarding.enterWeeklyHours('20');
    await onboarding.finishSetup();

    await onboarding.planAnotherWeek();
    await onboarding.expectFocusedScreen(AccessibilityID.screen.welcome);
    await onboarding.startPlanning();
    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.transportMode,
    );

    await onboarding.expectContinueUnavailable(
      AccessibilityID.screen.transportMode,
      'A new plan must not inherit the previous transport.',
    );
  });

  test('Back and Forward keep the answers on visited steps', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );

    await onboarding.goBack();
    await onboarding.expectStep(AccessibilityID.screen.weeklyHours);
    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.weeklyHours,
    );
    await onboarding.goForward();
    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.capacitySummary,
    );

    // The same answers still produce 20 × 2.4 × 0.85 × 1.2 = 48.96, rounded down once.
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );
  });

  test('a browser Back from completion does not reopen the steps', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');
    await onboarding.finishSetup();
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.setupComplete,
    );

    await onboarding.goBack();

    await onboarding.expectStep(AccessibilityID.screen.setupComplete);
    await onboarding.expectFocusedScreen(
      AccessibilityID.screen.setupComplete,
    );
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.setupComplete,
    );
  });

  test('a reload mid-flow starts again at Welcome', async ({ onboarding }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);
    await onboarding.enterWeeklyHours('20');
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );

    await onboarding.reloadTheApp();
    await onboarding.expectFocusedScreen(AccessibilityID.screen.welcome);
    await onboarding.startPlanning();

    await onboarding.expectContinueUnavailable(
      AccessibilityID.screen.transportMode,
      'A reload must discard every answer.',
    );
  });
});
