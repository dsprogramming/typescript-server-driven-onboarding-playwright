import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { expect, test } from '../base/ScaffoldTest';
import { BundledOption } from '../steps/OnboardingSteps';

const { screen } = AccessibilityID;

async function fontFamily(page: Page): Promise<string> {
  return page.getByRole('heading', { level: 1 }).evaluate((title) => getComputedStyle(title).fontFamily);
}

test('a font that arrives late never moves a visible screen', async ({ onboarding, page, scaffold }) => {
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*.ttf', async (route) => {
    await held;
    await route.continue();
  });
  // The page counts as loaded only after its font, so the test waits for the screen instead.
  await page.goto('./', { waitUntil: 'commit' });
  await onboarding.expectStep(screen.welcome);
  expect(await fontFamily(page)).not.toContain('Nunito');
  const before = await scaffold.edges(scaffold.lastItem);

  const arrived = page.waitForResponse('**/*.ttf');
  release();
  await arrived;
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => document.fonts.check('1em "Nunito"'))).toBe(true);
  expect(await fontFamily(page)).not.toContain('Nunito');
  expect(await scaffold.edges(scaffold.lastItem)).toEqual(before);

  await onboarding.startPlanning();
  await onboarding.expectStep(screen.transportMode);
  expect(await fontFamily(page)).toContain('Nunito');
});

test('the first screen waits for its styles, even when they are slow', async ({ onboarding, page }) => {
  const script = page.waitForEvent('requestfinished', (request) => request.url().endsWith('.js'));
  await page.route('**/*.css', async (route) => {
    // The styles start after the script and one more round trip, so a script that does not wait for them runs first.
    await script;
    await page.request.get('./favicon.svg');
    await route.continue();
  });
  await page.addInitScript(() => {
    const sheets: number[] = [];
    Object.assign(window, { sheets });
    new MutationObserver(() => {
      if (document.querySelector('main') !== null) sheets.push(document.styleSheets.length);
    }).observe(document, { childList: true, subtree: true });
  });
  await onboarding.launchTheApp();
  await onboarding.expectStep(screen.welcome);
  const sheets = await page.evaluate(() => Reflect.get(window, 'sheets') as number[]);
  expect(sheets.length).toBeGreaterThan(0);
  expect(Math.min(...sheets), 'a screen appeared before its styles').toBe(1);
});

test('a font that is on time is there from the first screen', async ({ onboarding, page, scaffold }) => {
  await onboarding.launchTheApp();
  expect(await fontFamily(page)).toContain('Nunito');
  await expect(scaffold.picture).toBeVisible();
});

test('nothing on a screen moves by itself', async ({ browserName, onboarding, page, scaffold }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium reports layout shifts.');
  await page.addInitScript(() => {
    const shifts: string[] = [];
    Object.assign(window, { shifts });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) shifts.push(JSON.stringify(entry));
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await onboarding.launchTheApp();
  await onboarding.startPlanning();
  // The car is a picture of another height, so choosing it moves the scene on purpose.
  await onboarding.chooseTransport(BundledOption.bicycle);
  await onboarding.confirmEveryEquipmentItem();
  await onboarding.chooseServiceArea(BundledOption.cityCenter);
  await onboarding.enterWeeklyHours('20');
  await onboarding.finishSetup();
  await onboarding.expectStep(screen.setupComplete);
  await expect(scaffold.picture).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'shifts') as string[])).toEqual([]);
});
