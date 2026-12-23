import { ScaffoldPage } from '../pages/ScaffoldPage';
import { expect, test as base } from './OnboardingTest';

/** Reaches the shared parts of a screen, and fails a test when the page reports an error, a violation of its policy, or a layout that never settles. */
export const test = base.extend<{ readonly scaffold: ScaffoldPage }>({
  scaffold: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));
    await page.addInitScript(() => {
      // A resize observer that keeps changing what it observes reports it here only.
      window.addEventListener('error', (event) => {
        console.error(event.message);
      });
    });
    await use(new ScaffoldPage(page));
    expect(problems, 'the page must not report a problem').toEqual([]);
  },
});

export { expect };
