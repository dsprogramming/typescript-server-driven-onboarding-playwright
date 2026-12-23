import type { Locator, Page } from '@playwright/test';

export interface Edges {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** The parts that every step shares, whatever the step asks. */
export class ScaffoldPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get back(): Locator {
    return this.page.getByRole('button', { name: 'Back', exact: true });
  }

  get title(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get content(): Locator {
    return this.page.locator('.screen__content');
  }

  get buttons(): Locator {
    return this.page.locator('.screen__footer');
  }

  get picture(): Locator {
    return this.page.locator('.screen__picture');
  }

  /** Everything in the content of the step, without the title above it. */
  get lastItem(): Locator {
    return this.page.locator('.screen__column > :last-child > :last-child');
  }

  async edges(part: Locator): Promise<Edges> {
    return part.evaluate((element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return { left, top, right, bottom };
    });
  }

  /** Scrolls everything that can scroll to its end, as a person would. */
  async scrollToTheEnd(): Promise<void> {
    await this.page.evaluate(() => {
      for (const part of document.querySelectorAll('.screen__content, .screen__flow')) {
        part.scrollTop = part.scrollHeight;
      }
    });
  }

  async contentScrolls(): Promise<boolean> {
    return this.content.evaluate((element) => element.scrollHeight > element.clientHeight + 1);
  }

  /** Playwright opens no on-screen keyboard, so this reports a lower visible area, as a browser does when one opens. */
  async openKeyboard(height: number): Promise<void> {
    await this.page.evaluate((covered) => {
      const { visualViewport } = window;
      if (visualViewport === null) throw new Error('The browser has no visual viewport.');
      Object.defineProperty(visualViewport, 'height', {
        configurable: true,
        get: () => window.innerHeight - covered,
      });
      visualViewport.dispatchEvent(new Event('resize'));
    }, height);
  }
}
