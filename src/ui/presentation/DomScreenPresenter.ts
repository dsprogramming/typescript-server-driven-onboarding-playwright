import type { NavigationScreen } from '../navigation/NavigationScreen';
import type { ScreenPresenter } from '../navigation/ScreenPresenter';
import { crossfade } from '../design-system/crossfade';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export class DomScreenPresenter implements ScreenPresenter<OnboardingScreen> {
  readonly #root: HTMLElement;
  readonly #prepare: () => void;
  /** Ends everything the visible screen has started. */
  #shown = new AbortController();

  /** `prepare` runs before a screen appears, while no visible text can move. */
  constructor(root: HTMLElement, prepare: () => void) {
    this.#root = root;
    this.#prepare = prepare;
  }

  show({ content }: NavigationScreen<OnboardingScreen>): void {
    // The first screen has nothing to fade from.
    if (this.#root.childElementCount === 0) this.#replace(content);
    else crossfade(() => { this.#replace(content); });
  }

  #replace(content: OnboardingScreen): void {
    this.#shown.abort();
    this.#shown = new AbortController();
    this.#prepare();
    this.#root.replaceChildren(content.element);
    content.start(this.#shown.signal);
    // The screen stands at its top already, and a jump to the heading would move the scene above it.
    content.element
      .querySelector<HTMLElement>('h1')
      ?.focus({ preventScroll: true });
  }
}
