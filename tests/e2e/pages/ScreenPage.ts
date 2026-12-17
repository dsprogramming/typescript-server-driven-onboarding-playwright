import { expect, type Locator, type Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';

/**
 * One onboarding step as automation sees it: how to recognize the screen and
 * reach the controls every step shares. Intent belongs in the steps above.
 */
export class ScreenPage {
  readonly page: Page;
  readonly screen: string;

  constructor(page: Page, screen: string) {
    this.page = page;
    this.screen = screen;
  }

  get heading(): Locator {
    return this.page.getByTestId(this.screen);
  }

  get primaryAction(): Locator {
    return this.page.getByTestId(AccessibilityID.primaryAction);
  }

  get secondaryAction(): Locator {
    return this.page.getByTestId(AccessibilityID.secondaryAction);
  }

  get estimate(): Locator {
    return this.page.getByTestId(AccessibilityID.capacityEstimate);
  }

  get options(): Locator {
    return this.page.locator(
      `[data-testid^="${AccessibilityID.optionPrefix}"]`,
    );
  }

  option(index: number): Locator {
    return this.page.getByTestId(AccessibilityID.option(index));
  }

  async awaitAppearance(): Promise<this> {
    await expect(this.heading).toBeVisible();
    return this;
  }

  async tapContinue(): Promise<void> {
    await this.primaryAction.click();
  }

  async tapSecondary(): Promise<void> {
    await this.secondaryAction.click();
  }

  async canContinue(): Promise<boolean> {
    return this.primaryAction.isEnabled();
  }

  async estimatedStops(): Promise<number> {
    const label = await this.estimate.innerText();
    const first = label.trim().split(/\s+/)[0];
    const stops = first === undefined ? Number.NaN : Number.parseInt(first, 10);
    if (Number.isNaN(stops)) {
      throw new Error(`The estimate "${label}" does not start with a number.`);
    }
    return stops;
  }

  async hasHorizontalOverflow(): Promise<boolean> {
    return this.page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
  }
}
