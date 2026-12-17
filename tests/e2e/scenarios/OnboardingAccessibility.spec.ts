import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { test } from '../base/OnboardingTest';
import {
  BundledOption,
  type OnboardingSteps,
} from '../steps/OnboardingSteps';

async function walkEveryScreen(
  onboarding: OnboardingSteps,
): Promise<void> {
  await onboarding.launchTheApp();
  await onboarding.expectStepUsable(
    AccessibilityID.screen.welcome,
  );
  await onboarding.startPlanning();
  await onboarding.expectStepUsable(
    AccessibilityID.screen.transportMode,
  );
  await onboarding.chooseTransport(BundledOption.bicycle);
  await onboarding.expectStepUsable(
    AccessibilityID.screen.equipmentReadiness,
  );
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.expectStepUsable(
    AccessibilityID.screen.serviceArea,
  );
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await onboarding.expectStepUsable(
    AccessibilityID.screen.weeklyHours,
  );
  await onboarding.enterWeeklyHours('20');
  await onboarding.expectStepUsable(
    AccessibilityID.screen.capacitySummary,
  );
  await onboarding.finishSetup();
  await onboarding.expectStepUsable(
    AccessibilityID.screen.setupComplete,
  );
  await onboarding.expectEstimatedStops(
    48,
    AccessibilityID.screen.setupComplete,
  );
}

test.describe('320-pixel viewport', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('the whole flow remains usable at 320 pixels', async ({
    onboarding,
  }) => {
    await walkEveryScreen(onboarding);
  });
});

test.describe('200-percent zoom', () => {
  test.use({
    viewport: { width: 640, height: 360 },
    deviceScaleFactor: 2,
  });

  test('the whole flow remains usable at 200-percent zoom', async ({
    onboarding,
  }) => {
    await walkEveryScreen(onboarding);
  });
});

test('the whole flow can be completed with the keyboard alone', async ({
  onboarding,
}) => {
  await onboarding.launchTheApp();
  await onboarding.expectFocusedScreen(AccessibilityID.screen.welcome);
  await onboarding.startPlanningByKeyboard();
  await onboarding.expectFocusedScreen(
    AccessibilityID.screen.transportMode,
  );
  await onboarding.chooseTransportByKeyboard(BundledOption.bicycle);
  await onboarding.expectFocusedScreen(
    AccessibilityID.screen.equipmentReadiness,
  );
  await onboarding.confirmEveryEquipmentItemByKeyboard();
  await onboarding.expectFocusedScreen(AccessibilityID.screen.serviceArea);
  await onboarding.chooseServiceAreaByKeyboard(BundledOption.cityCenter);
  await onboarding.expectFocusedScreen(AccessibilityID.screen.weeklyHours);
  await onboarding.enterWeeklyHoursByKeyboard('20');
  await onboarding.expectFocusedScreen(
    AccessibilityID.screen.capacitySummary,
  );
  await onboarding.finishSetupByKeyboard();
  await onboarding.expectFocusedScreen(
    AccessibilityID.screen.setupComplete,
  );
  await onboarding.expectEstimatedStops(
    48,
    AccessibilityID.screen.setupComplete,
  );
});
