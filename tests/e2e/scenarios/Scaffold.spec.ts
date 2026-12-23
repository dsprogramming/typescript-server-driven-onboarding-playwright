import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/ScaffoldTest';
import { BundledOption, type OnboardingSteps } from '../steps/OnboardingSteps';

const { screen } = AccessibilityID;

async function openWeeklyHours(onboarding: OnboardingSteps): Promise<void> {
  await onboarding.launchTheApp();
  await onboarding.startPlanning();
  await onboarding.chooseTransport(BundledOption.bicycle);
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await onboarding.expectStep(screen.weeklyHours);
}

/** Runs a check on every screen, in the order of the flow. */
async function onEveryScreen(
  onboarding: OnboardingSteps,
  check: (name: string) => Promise<void>,
): Promise<void> {
  await onboarding.launchTheApp();
  await check(screen.welcome);
  await onboarding.startPlanning();
  await onboarding.expectStep(screen.transportMode);
  await check(screen.transportMode);
  await onboarding.chooseTransport(BundledOption.bicycle);
  await onboarding.expectStep(screen.equipmentReadiness);
  await check(screen.equipmentReadiness);
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.expectStep(screen.serviceArea);
  await check(screen.serviceArea);
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await onboarding.expectStep(screen.weeklyHours);
  await check(screen.weeklyHours);
  await onboarding.enterWeeklyHours('20');
  await onboarding.expectStep(screen.capacitySummary);
  await check(screen.capacitySummary);
  await onboarding.finishSetup();
  await onboarding.expectStep(screen.setupComplete);
  await check(screen.setupComplete);
}

test.describe('Back', () => {
  test('stands on every step except Welcome and the completed plan', async ({ onboarding, scaffold }) => {
    await onEveryScreen(onboarding, async (name) => {
      const isEnd = name === screen.welcome || name === screen.setupComplete;
      await expect(scaffold.back, name).toHaveCount(isEnd ? 0 : 1);
      if (isEnd) return;
      const { left, top, right, bottom } = await scaffold.edges(scaffold.back);
      expect([left, top, right, bottom], name).toEqual([16, 2, 60, 46]);
    });
  });

  test('goes through the browser history and keeps every answer', async ({ onboarding, scaffold }) => {
    await openWeeklyHours(onboarding);
    await onboarding.enterWeeklyHours('20');
    await onboarding.expectStep(screen.capacitySummary);

    for (const step of [screen.weeklyHours, screen.serviceArea, screen.equipmentReadiness, screen.transportMode]) {
      await scaffold.back.click();
      await onboarding.expectFocusedScreen(step);
      await onboarding.expectContinueAvailable(step);
    }
    await scaffold.back.click();
    await onboarding.expectFocusedScreen(screen.welcome);

    // The control moved the browser back and added nothing, so Forward still leads through the steps.
    await onboarding.goForward();
    await onboarding.expectFocusedScreen(screen.transportMode);
  });

  test('comes before the title, and the title before the content', async ({ onboarding, page, scaffold }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.expectFocusedScreen(screen.transportMode);
    await page.keyboard.press('Shift+Tab');
    await expect(scaffold.back).toBeFocused();
    await page.keyboard.press('Enter');
    await onboarding.expectFocusedScreen(screen.welcome);
  });
});

test('a window that changes size keeps the typed text, its focus, and the step', async ({ onboarding, page, scaffold }) => {
  await openWeeklyHours(onboarding);
  const field = page.getByRole('textbox');
  await field.pressSequentially('12.5');
  await field.evaluate((element) => {
    if (element instanceof HTMLInputElement) element.setSelectionRange(2, 2);
  });
  const windows = [
    { width: 1210, height: 834, isSplit: true },
    { width: 834, height: 1210, isSplit: false },
    { width: 390, height: 844, isSplit: false },
    { width: 640, height: 360, isSplit: false },
    { width: 951, height: 669, isSplit: true },
  ];
  for (const { width, height, isSplit } of windows) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(async () => (await scaffold.edges(scaffold.title)).right <= (await scaffold.edges(field)).left)
      .toBe(isSplit);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('12.5');
    await expect(field).toBeInViewport({ ratio: 1 });
  }
  await page.keyboard.type('3');
  await expect(field).toHaveValue('123.5');
});

const lowWindows = [
  { name: 'at 200-percent zoom', width: 640, height: 360 },
  { name: 'on a narrow phone', width: 320, height: 568 },
];

for (const { name, width, height } of lowWindows) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } });

    test('the content scrolls above buttons that stay, and its last item comes clear of them', async ({ onboarding, scaffold }) => {
      const scrolled: string[] = [];
      await onEveryScreen(onboarding, async (step) => {
        const before = await scaffold.edges(scaffold.buttons);
        // The space under the buttons of a short window.
        expect(before.bottom, step).toBeCloseTo(height - 16, 0);
        if (await scaffold.contentScrolls()) scrolled.push(step);
        await scaffold.scrollToTheEnd();
        expect(await scaffold.edges(scaffold.buttons), step).toEqual(before);
        const { bottom } = await scaffold.edges(scaffold.lastItem);
        expect(bottom, `${step} hides its last item`).toBeLessThanOrEqual(before.top - 11.9);
      });
      expect(scrolled, 'this window must be too low for some steps').not.toEqual([]);
    });
  });
}

test.describe('a keyboard alone', () => {
  test.use({ viewport: { width: 640, height: 360 } });

  test('scrolls a plan that has no control inside', async ({ onboarding, page, scaffold }) => {
    await openWeeklyHours(onboarding);
    await onboarding.enterWeeklyHours('20');
    await onboarding.expectFocusedScreen(screen.capacitySummary);
    await page.keyboard.press('Shift+Tab');
    await expect(scaffold.content).toBeFocused();
    await expect(page.getByRole('region', { name: 'Your delivery plan' })).toBeFocused();
    await page.keyboard.press('End');
    await expect.poll(() => scaffold.content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  });
});

test.describe('beside a picture', () => {
  test.use({ viewport: { width: 1210, height: 834 } });

  test('the buttons follow the content in the middle of its half', async ({ onboarding, scaffold }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.expectStep(screen.transportMode);
    const item = await scaffold.edges(scaffold.lastItem);
    const buttons = await scaffold.edges(scaffold.buttons);
    expect(buttons.top - item.bottom).toBeCloseTo(24, 0);
    expect([buttons.left, buttons.right]).toEqual([687.5, 1127.5]);
    expect(await scaffold.edges(scaffold.picture)).toEqual({ left: 0, top: 0, right: 605, bottom: 834 });
  });

  test('a title higher than its half scrolls on its own', async ({ onboarding, page, scaffold }) => {
    // Text at 140 percent in the smallest window that still has two halves.
    await page.setViewportSize({ width: 610, height: 480 });
    await page.addInitScript(() => {
      window.addEventListener('DOMContentLoaded', () => {
        document.documentElement.style.setProperty('font-size', '22.4px');
      });
    });
    await openWeeklyHours(onboarding);
    const end = await page.locator('.screen__subtitle').evaluate((subtitle) => {
      const header = subtitle.parentElement;
      if (header === null) return Number.NaN;
      header.scrollTop = header.scrollHeight;
      return subtitle.getBoundingClientRect().bottom;
    });
    expect(end).toBeLessThanOrEqual(480);
    await expect(page.getByRole('region', { name: 'Set your weekly availability' })).toHaveAttribute('tabindex', '0');
    await expect(scaffold.back).toBeInViewport({ ratio: 1 });
  });

  test('a lower window fixes them to the bottom', async ({ onboarding, page, scaffold }) => {
    await onboarding.launchTheApp();
    await onboarding.startPlanning();
    await onboarding.chooseTransport(BundledOption.bicycle);
    await onboarding.expectStep(screen.equipmentReadiness);
    await page.setViewportSize({ width: 1000, height: 480 });
    await expect.poll(async () => (await scaffold.edges(scaffold.buttons)).bottom).toBeCloseTo(464, 0);
    expect((await scaffold.edges(scaffold.title)).right).toBeLessThanOrEqual(500 - 36);
  });
});

test.describe('an on-screen keyboard', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('moves the buttons up and leaves the field in sight', async ({ onboarding, page, scaffold }) => {
    await openWeeklyHours(onboarding);
    await expect(scaffold.picture).toBeVisible();
    await page.getByRole('textbox').focus();
    await expect(scaffold.picture).toBeHidden();
    await scaffold.openKeyboard(336);
    await expect.poll(async () => (await scaffold.edges(scaffold.buttons)).bottom).toBeCloseTo(844 - 336 - 16, 0);
    const field = await scaffold.edges(page.getByRole('textbox'));
    expect(field.bottom).toBeLessThan((await scaffold.edges(scaffold.buttons)).top);
  });

  test('in a low window sends the buttons after the content, where scrolling reaches them', async ({ onboarding, page, scaffold }) => {
    await openWeeklyHours(onboarding);
    await page.setViewportSize({ width: 844, height: 390 });
    const field = page.getByRole('textbox');
    await field.focus();
    await scaffold.openKeyboard(200);
    // 190 is left of the window, and Back takes 46 of it.
    await expect.poll(async () => (await scaffold.edges(field)).bottom).toBeLessThanOrEqual(190);
    expect((await scaffold.edges(field)).top).toBeGreaterThanOrEqual(46);
    await scaffold.scrollToTheEnd();
    const buttons = await scaffold.edges(scaffold.buttons);
    expect(buttons.top).toBeGreaterThanOrEqual(46);
    expect(buttons.bottom).toBeLessThanOrEqual(190);
  });
});
