import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/ScaffoldTest';
import { BundledOption } from '../steps/OnboardingSteps';

const { screen } = AccessibilityID;

/** Counts the fades that the page asks for, without changing them. */
async function countFades(page: Page): Promise<() => Promise<number>> {
  await page.addInitScript(() => {
    const fades = { count: 0 };
    Object.assign(window, { fades });
    const original = Reflect.get(document, 'startViewTransition') as ((change: () => void) => unknown) | undefined;
    if (original === undefined) return;
    Object.defineProperty(document, 'startViewTransition', {
      value: (change: () => void) => {
        fades.count += 1;
        return original.call(document, change);
      },
    });
  });
  return () => page.evaluate(() => (Reflect.get(window, 'fades') as { count: number }).count);
}

test('a step fades in where the browser can do it', async ({ onboarding, page }) => {
  const fades = await countFades(page);
  await onboarding.launchTheApp();
  const before = await fades();
  await onboarding.startPlanning();
  await onboarding.expectFocusedScreen(screen.transportMode);
  const canFade = await page.evaluate(() => 'startViewTransition' in document);
  expect(await fades()).toBe(canFade ? before + 1 : 0);
});

test('two quick Backs end on the right step with its answer', async ({ onboarding, page, scaffold }) => {
  await onboarding.launchTheApp();
  await onboarding.startPlanning();
  await onboarding.chooseTransport(BundledOption.scooter);
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.expectStep(screen.serviceArea);
  // The second one starts as soon as the first has changed the step, in the middle of its fade.
  await page.evaluate(() => {
    window.addEventListener('popstate', () => { window.history.back(); }, { once: true });
    window.history.back();
  });
  await onboarding.expectFocusedScreen(screen.transportMode);
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.getByRole('radio', { name: 'Scooter' })).toBeChecked();
  await expect(scaffold.back).toBeVisible();
});

test.describe('with less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('a step changes at once', async ({ onboarding, page }) => {
    const fades = await countFades(page);
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.expectFocusedScreen(screen.transportMode);
    expect(await fades()).toBe(0);
  });
});
