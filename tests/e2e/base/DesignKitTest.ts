import { test as base, expect } from '@playwright/test';
import { DesignKitPage } from '../pages/DesignKitPage';

/** Opens the design kit page, and fails a test when the page reports an error or a violation of its policy. */
export const test = base.extend<{ readonly kit: DesignKitPage }>({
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

export { expect };
