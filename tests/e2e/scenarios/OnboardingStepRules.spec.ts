import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/OnboardingTest';
import { BundledOption } from '../steps/OnboardingSteps';

test.describe('Onboarding step rules', () => {
  test('a transport choice withholds Continue until something is selected', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();

    await onboarding.expectContinueUnavailable(
      AccessibilityID.screen.transportMode,
      'No transport is selected yet.',
    );
    await onboarding.transport.select(BundledOption.bicycle);
    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.transportMode,
    );
  });

  test('a service-area choice withholds Continue until something is selected', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();

    await onboarding.expectContinueUnavailable(
      AccessibilityID.screen.serviceArea,
      'No service area is selected yet.',
    );
    await onboarding.serviceArea.select(BundledOption.cityCenter);
    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.serviceArea,
    );
  });

  test('equipment withholds Continue until every item is confirmed', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    const equipment = await onboarding.equipment.awaitAppearance();
    const required = await equipment.requiredItemCount();

    expect(required).toBeGreaterThan(1);
    for (let index = 0; index < required - 1; index += 1) {
      await equipment.confirmItem(index);
      await onboarding.expectContinueUnavailable(
        AccessibilityID.screen.equipmentReadiness,
        `Item ${String(index + 1)} of ${String(required)} is confirmed.`,
      );
    }

    await equipment.confirmItem(required - 1);
    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.equipmentReadiness,
    );
  });

  test('changing transport clears equipment readiness', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    const equipment = await onboarding.equipment.awaitAppearance();

    await equipment.confirmEveryItem();
    await onboarding.expectContinueAvailable(
      AccessibilityID.screen.equipmentReadiness,
    );

    await onboarding.changeTransport();
    await onboarding.chooseTransport(BundledOption.car);
    await onboarding.expectContinueUnavailable(
      AccessibilityID.screen.equipmentReadiness,
      'A different transport must require its own equipment confirmation again.',
    );
  });

  test('weekly hours below the minimum keep the courier on the step', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);

    await onboarding.enterWeeklyHours('2');
    await onboarding.expectStep(AccessibilityID.screen.weeklyHours);

    // Appending a digit turns the rejected 2 into an accepted 20, which proves
    // the step was refusing the value rather than failing to accept input.
    const weeklyHours = await onboarding.weeklyHours.awaitAppearance();
    await weeklyHours.enterHours('0');
    await weeklyHours.tapContinue();

    // 20 hours × 2.4 stops per hour × 0.85 for a bicycle × 1.2 in the city center = 48.96, rounded down once.
    await onboarding.expectEstimatedStops(
      48,
      AccessibilityID.screen.capacitySummary,
    );
  });

  test('weekly hours above the maximum are rejected and fractions accepted', async ({
    onboarding,
  }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.confirmEveryEquipmentItem();
    await onboarding.chooseServiceArea(BundledOption.cityCenter);

    await onboarding.enterWeeklyHours('61');
    await onboarding.expectStep(AccessibilityID.screen.weeklyHours);
    await onboarding.replaceWeeklyHours('12.5');

    // 12.5 hours × 2.4 × 0.85 × 1.2 = 30.6, rounded down once.
    await onboarding.expectEstimatedStops(
      30,
      AccessibilityID.screen.capacitySummary,
    );
  });
});
