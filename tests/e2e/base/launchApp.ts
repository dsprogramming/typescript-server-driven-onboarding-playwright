import type { Page } from '@playwright/test';
import type { OnboardingResource } from '../../../src/data/loading/OnboardingResource';

export interface ConfigurationSection {
  readonly resource: OnboardingResource;
  readonly body: string;
}

/**
 * Opens the built site at Vite's base path. Any configuration replacement is
 * installed first, so the app reads the fixture through its real loader.
 */
export async function launchApp(
  page: Page,
  configuration: readonly ConfigurationSection[] = [],
): Promise<void> {
  for (const section of configuration) {
    await page.route(`**/${section.resource}.json`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: section.body,
      });
    });
  }
  await page.goto('./');
}
