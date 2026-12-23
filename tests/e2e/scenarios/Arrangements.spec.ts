import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/OnboardingTest';
import { BundledOption, type OnboardingSteps } from '../steps/OnboardingSteps';

const { screen } = AccessibilityID;
const WCAG_21_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const arrangements = [
  { name: 'a phone in dark', width: 390, height: 844, scheme: 'dark', text: 1 },
  { name: 'a wide window in dark', width: 1210, height: 834, scheme: 'dark', text: 1 },
  { name: 'a tall tablet', width: 834, height: 1210, scheme: 'light', text: 1 },
  { name: 'text of 200 percent', width: 320, height: 640, scheme: 'light', text: 2 },
  { name: 'zoom of 400 percent', width: 320, height: 256, scheme: 'light', text: 1 },
] as const;

/** Runs the check on each of the seven screens. */
async function onEveryScreen(
  onboarding: OnboardingSteps,
  check: (screen: string) => Promise<void>,
): Promise<void> {
  const at = async (name: string): Promise<void> => {
    await onboarding.expectStep(name);
    await check(name);
  };
  await onboarding.launchTheApp();
  await at(screen.welcome);
  await onboarding.startPlanning();
  await at(screen.transportMode);
  await onboarding.chooseTransport(BundledOption.bicycle);
  await at(screen.equipmentReadiness);
  await onboarding.confirmEveryEquipmentItem();
  await at(screen.serviceArea);
  await onboarding.chooseServiceArea(BundledOption.residential);
  await at(screen.weeklyHours);
  await onboarding.enterWeeklyHours('20');
  await at(screen.capacitySummary);
  await onboarding.finishSetup();
  await at(screen.setupComplete);
}

/** Says what is wrong with the element in focus, or nothing. */
async function focusProblem(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const focused = document.activeElement;
    if (focused === null || focused === document.body) return 'nothing has the focus';
    // A native control that covers its card is transparent, so the card shows the focus.
    const visible = focused.closest('.selection-card') ?? focused;
    const name = visible.textContent.trim() || visible.className;
    const { outlineStyle, borderColor } = getComputedStyle(visible);
    if (outlineStyle === 'none' && borderColor === 'rgba(0, 0, 0, 0)') return `${name} shows no focus`;
    const { left, right, top, bottom } = visible.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight + 1) return `${name} is outside the window`;
    // The middle and a point near both ends must belong to it, and not to a button above it.
    for (const y of [top + 4, (top + bottom) / 2, bottom - 4]) {
      const hit = document.elementFromPoint((left + right) / 2, y);
      if (hit === null || !(visible.contains(hit) || hit.contains(visible))) return `${name} is covered`;
    }
    return null;
  });
}

for (const { name, width, height, scheme, text } of arrangements) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, colorScheme: scheme });

    test.beforeEach(async ({ page }) => {
      if (text === 1) return;
      await page.addInitScript((scale) => {
        document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.style.setProperty('font-size', `${String(scale * 100)}%`);
        });
      }, text);
    });

    test('every screen passes the axe audit', async ({ onboarding, page }) => {
      await onEveryScreen(onboarding, async (shown) => {
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_21_AA).analyze();
        expect(violations, `${shown} must pass the axe audit`).toEqual([]);
      });
    });

    test('Tab reaches every control, and each is in view with its focus', async ({ onboarding, page }) => {
      await onEveryScreen(onboarding, async (shown) => {
        // A choice of one is a single stop, and the arrow keys reach its other cards.
        const last = page.locator(':is(button:enabled, input):not([tabindex="-1"])').last();
        for (let press = 0; press < 12; press += 1) {
          await page.keyboard.press('Tab');
          // Safari scrolls to a control in the frame after its focus.
          await expect.poll(() => focusProblem(page), { message: shown }).toBeNull();
          if (await last.evaluate((control) => control === document.activeElement)) return;
        }
        throw new Error(`Tab never reached the last control of ${shown}.`);
      });
    });
  });
}
