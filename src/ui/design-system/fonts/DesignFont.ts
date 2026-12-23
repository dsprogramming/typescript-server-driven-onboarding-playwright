/** The time a start may wait for the font. After it the screens begin in the system font. */
const LONGEST_WAIT_MILLISECONDS = 1000;

/** What the font needs from the page, so its timing can be tested without one. */
export interface FontPage {
  load(): Promise<unknown>;
  use(): void;
}

/**
 * Decides when the page starts to use Nunito.
 *
 * Text that changes its font on a visible screen moves everything under it.
 * The font therefore begins only together with a new screen, and a late one waits for the next.
 */
export class DesignFont {
  readonly #page: FontPage;
  #isLoaded = false;
  #loading: Promise<void> | null = null;

  constructor(page: FontPage) {
    this.#page = page;
  }

  /** Ends when the font has arrived, has failed, or has taken too long. It never rejects, because the application works without it. */
  async arrival(): Promise<void> {
    this.#loading ??= this.#page.load().then(
      () => {
        this.#isLoaded = true;
      },
      () => undefined,
    );
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, LONGEST_WAIT_MILLISECONDS);
    });
    await Promise.race([this.#loading, limit]);
    clearTimeout(timer);
  }

  /** Called before a screen appears. */
  useIfLoaded(): void {
    if (this.#isLoaded) this.#page.use();
  }
}

export const browserFontPage: FontPage = {
  load: () => document.fonts.load('1em "Nunito"'),
  use: () => {
    document.documentElement.dataset.font = 'ready';
  },
};
