import type { Locator, Page } from '@playwright/test';
import { DesignKitID, type KitTheme } from '../../../src/composition/designKit/DesignKitID';

/** The public page with every component in every state. */
export class DesignKitPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('./design-kit/');
    await this.page.evaluate(() => document.fonts.ready);
  }

  part(id: string): Locator {
    return this.page.getByTestId(id);
  }

  get buttons(): Locator {
    return this.part(DesignKitID.buttons).locator('.action-button');
  }

  get narrowButtons(): Locator {
    return this.part(DesignKitID.narrowButtons).getByRole('button');
  }

  card(group: 'single' | 'multiple', index: number): Locator {
    return this.part(DesignKitID.option(group, index));
  }

  /** The native radio button of the theme switch. */
  theme(theme: KitTheme): Locator {
    return this.part(DesignKitID.theme(theme)).locator('input');
  }

  /** The native radio button or checkbox inside a card. */
  control(group: 'single' | 'multiple', index: number): Locator {
    return this.card(group, index).locator('input');
  }

  /** Does what a larger text size in the browser's settings does. */
  async setRootFontSize(pixels: number): Promise<void> {
    await this.page.evaluate((size) => {
      document.documentElement.style.setProperty('font-size', `${String(size)}px`);
    }, pixels);
  }

  /** The visible texts and controls that are wider than their room, or cut off at the bottom. */
  async clippedTexts(): Promise<string[]> {
    return this.page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLElement>('.kit button, .kit span, .kit p, .kit li, .kit dd, .kit label'),
      )
        .filter(
          (element) =>
            element.clientWidth > 0 &&
            (element.scrollWidth > element.clientWidth + 1 ||
              (getComputedStyle(element).overflowY !== 'visible' &&
                element.scrollHeight > element.clientHeight + 1)) &&
            element.closest('[aria-hidden]') === null &&
            getComputedStyle(element).display !== 'inline',
        )
        .map((element) => element.className || element.textContent),
    );
  }

  async hasHorizontalOverflow(): Promise<boolean> {
    return this.page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
  }
}
