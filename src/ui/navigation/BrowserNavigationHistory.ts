import type { HistoryEnvironment } from './HistoryEnvironment';
import type {
  NavigationHistory,
  NavigationHistoryListener,
} from './NavigationHistory';
import { isNavigationState, type NavigationState } from './NavigationState';

export class BrowserNavigationHistory implements NavigationHistory {
  readonly #environment: HistoryEnvironment;

  constructor(environment: HistoryEnvironment) {
    this.#environment = environment;
  }

  replace(state: NavigationState): void {
    this.#environment.history.replaceState(state, '');
  }

  push(state: NavigationState): void {
    this.#environment.history.pushState(state, '');
  }

  go(delta: number): void {
    this.#environment.history.go(delta);
  }

  onPopState(listener: NavigationHistoryListener): () => void {
    return this.#environment.subscribe(() => {
      const state = this.#environment.history.state;
      listener(isNavigationState(state) ? state : null);
    });
  }
}
