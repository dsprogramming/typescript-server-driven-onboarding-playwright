import type { NavigationScreen } from '../navigation/NavigationScreen';
import type { ScreenPresenter } from '../navigation/ScreenPresenter';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export class DomScreenPresenter implements ScreenPresenter<OnboardingScreen> {
  readonly #root: HTMLElement;
  /** Ends everything the visible screen has started. */
  #shown = new AbortController();

  constructor(root: HTMLElement) {
    this.#root = root;
  }

  show({ content }: NavigationScreen<OnboardingScreen>): void {
    this.#shown.abort();
    this.#shown = new AbortController();
    this.#root.replaceChildren(content.element);
    content.start(this.#shown.signal);
    // The screen stands at its top already, and a jump to the heading would move the scene above it.
    content.element
      .querySelector<HTMLElement>('h1')
      ?.focus({ preventScroll: true });
  }
}
