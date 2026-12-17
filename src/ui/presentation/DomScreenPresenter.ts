import type { NavigationScreen } from '../navigation/NavigationScreen';
import type { ScreenPresenter } from '../navigation/ScreenPresenter';

export class DomScreenPresenter implements ScreenPresenter<HTMLElement> {
  readonly #root: HTMLElement;

  constructor(root: HTMLElement) {
    this.#root = root;
  }

  show(screen: NavigationScreen<HTMLElement>): void {
    this.#root.replaceChildren(screen.content);
    const heading = screen.content.querySelector<HTMLElement>('h1');
    heading?.focus();
  }
}
