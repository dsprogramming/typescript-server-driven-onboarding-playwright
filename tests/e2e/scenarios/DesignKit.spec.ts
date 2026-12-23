import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import { DesignKitID } from '../../../src/composition/designKit/DesignKitID';
import { size } from '../../../src/ui/design-system/tokens/tokens';
import { DesignKitPage } from '../pages/DesignKitPage';

const WCAG_21_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const test = base.extend<{ readonly kit: DesignKitPage }>({
  kit: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));
    const kit = new DesignKitPage(page);
    await kit.open();
    await use(kit);
    expect(problems, 'the page must not break a rule of its policy').toEqual([]);
  },
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every component passes the WCAG 2.1 AA axe audit in ${colorScheme}`, async ({ kit }) => {
    await kit.page.emulateMedia({ colorScheme });
    // The colors of a selection take a moment to change, and the audit reads them as they are.
    await kit.page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    );
    const results = await new AxeBuilder({ page: kit.page })
      .withTags(WCAG_21_AA)
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('a choice of one is one Tab stop and moves with the arrow keys', async ({ kit }) => {
  await kit.control('single', 0).focus();
  await kit.page.keyboard.press('ArrowDown');
  await expect(kit.control('single', 1)).toBeFocused();
  await expect(kit.control('single', 1)).toBeChecked();
  await expect(kit.control('single', 0)).not.toBeChecked();
  await kit.page.keyboard.press('Tab');
  await expect(kit.control('multiple', 0)).toBeFocused();
});

test('items to confirm are separate Tab stops and toggle with Space', async ({ kit }) => {
  await kit.control('multiple', 0).focus();
  await kit.page.keyboard.press('Space');
  await expect(kit.control('multiple', 0)).not.toBeChecked();
  await kit.page.keyboard.press('Tab');
  await expect(kit.control('multiple', 1)).toBeFocused();
  await kit.page.keyboard.press('Space');
  await expect(kit.control('multiple', 1)).toBeChecked();
  await expect(kit.control('multiple', 0)).not.toBeChecked();
});

test('a click anywhere on a card selects it, and its size stays', async ({ kit }) => {
  const card = kit.card('single', 2);
  const sizeOf = (): Promise<number[]> =>
    card.evaluate((element) => {
      const { width, height } = element.getBoundingClientRect();
      return [width, height];
    });
  const before = await sizeOf();
  await card.click({ position: { x: 8, y: 40 } });
  await expect(kit.control('single', 2)).toBeChecked();
  expect(await sizeOf()).toEqual(before);
});

test('the check mark stands in the middle of its circle', async ({ kit }) => {
  const middleOf = (selector: string): Promise<number[]> =>
    kit.card('single', 0).locator(selector).evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x + width / 2, y + height / 2];
    });
  expect(await middleOf('.selection-mark .icon')).toEqual(await middleOf('.selection-mark'));
});

test('controls have the heights of the design at the default text size', async ({ kit }) => {
  const heightOf = async (selector: string): Promise<number> =>
    kit.page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().height);
  expect(await heightOf('.action-button')).toBe(size.button);
  expect(await heightOf('.selection-card')).toBe(size.selectionCard);
  expect(await heightOf('.form-field__input')).toBe(size.selectionCard);
  expect(await heightOf('.feature-row')).toBe(size.featureRow);
  expect(await heightOf('.summary-row')).toBe(size.summaryRow);
  expect(await heightOf('.highlight-card__surface')).toBe(size.highlightCard);
  expect(await heightOf('.back-button')).toBe(size.minimumTouchTarget);
});

test('a long button title shrinks to one line, then wraps, and never shrinks at a large text size', async ({ kit }) => {
  const title = kit.narrowButtons.nth(1).locator('span');
  const lines = (): Promise<number> =>
    title.evaluate((element) =>
      Math.round(element.clientHeight / Number.parseFloat(getComputedStyle(element).lineHeight)),
    );
  const scale = (): Promise<number> =>
    title.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize) /
      Number.parseFloat(getComputedStyle(element.parentElement ?? element).fontSize),
    );
  expect(await lines()).toBe(1);
  expect(await scale()).toBeLessThan(1);
  expect(await scale()).toBeGreaterThanOrEqual(0.749);

  await kit.page.setViewportSize({ width: 320, height: 640 });
  await expect.poll(scale).toBeCloseTo(0.75, 2);
  expect(await lines()).toBe(2);

  await kit.setRootFontSize(24);
  await expect.poll(scale).toBe(1);
});

test('large text drops the decoration and clips nothing', async ({ kit }) => {
  const parcel = kit.part(DesignKitID.cards).locator('.illustration');
  const circle = kit.card('single', 0).locator('.icon-circle');
  await kit.page.setViewportSize({ width: 390, height: 844 });
  await expect(parcel).toBeVisible();

  await kit.setRootFontSize(20);
  await expect(parcel).toBeHidden();
  await expect(circle).toBeVisible();
  expect(await kit.clippedTexts()).toEqual([]);

  await kit.setRootFontSize(32);
  await expect(circle).toBeHidden();
  expect(await kit.clippedTexts()).toEqual([]);
  expect(await kit.hasHorizontalOverflow()).toBe(false);
});

test('nothing is clipped at 320 pixels', async ({ kit }) => {
  await kit.page.setViewportSize({ width: 320, height: 640 });
  expect(await kit.hasHorizontalOverflow()).toBe(false);
  expect(await kit.clippedTexts()).toEqual([]);
});
