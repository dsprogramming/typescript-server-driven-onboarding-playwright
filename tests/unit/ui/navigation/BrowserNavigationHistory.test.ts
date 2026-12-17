import { describe, expect, it } from 'vitest';
import {
  browserHistoryEnvironment,
  type BrowserWindow,
  type HistoryEnvironment,
  type HistoryLike,
} from '../../../../src/ui/navigation/HistoryEnvironment';
import { BrowserNavigationHistory } from '../../../../src/ui/navigation/BrowserNavigationHistory';
import type { NavigationState } from '../../../../src/ui/navigation/NavigationState';

const state: NavigationState = {
  app: 'routeready',
  run: 'run-1',
  index: 2,
  screen: 'onboarding.screen.serviceArea',
  completed: false,
};

class FakeHistory implements HistoryLike {
  state: unknown = null;
  readonly replaced: unknown[] = [];
  readonly pushed: unknown[] = [];
  readonly moves: number[] = [];

  replaceState(data: unknown): void {
    this.replaced.push(data);
    this.state = data;
  }

  pushState(data: unknown): void {
    this.pushed.push(data);
    this.state = data;
  }

  go(delta?: number): void {
    this.moves.push(delta ?? 0);
  }
}

class FakeEnvironment implements HistoryEnvironment {
  readonly history = new FakeHistory();
  readonly #listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  emit(stateValue: unknown): void {
    this.history.state = stateValue;
    for (const listener of this.#listeners) {
      listener();
    }
  }
}

class FakeWindow implements BrowserWindow {
  readonly history = new FakeHistory();
  readonly #listeners = new Set<() => void>();

  addEventListener(_type: 'popstate', listener: () => void): void {
    this.#listeners.add(listener);
  }

  removeEventListener(_type: 'popstate', listener: () => void): void {
    this.#listeners.delete(listener);
  }

  emit(stateValue: unknown): void {
    this.history.state = stateValue;
    for (const listener of this.#listeners) {
      listener();
    }
  }
}

describe('Browser navigation history', () => {
  it('replaces, pushes, and moves through browser history', () => {
    const environment = new FakeEnvironment();
    const history = new BrowserNavigationHistory(environment);

    history.replace(state);
    expect(environment.history.replaced).toEqual([state]);
    expect(environment.history.state).toBe(state);

    history.push({ ...state, index: 3 });
    expect(environment.history.pushed).toEqual([{ ...state, index: 3 }]);

    history.go(-2);
    expect(environment.history.moves).toEqual([-2]);
  });

  it('reports a valid state after popstate and ignores a foreign state', () => {
    const environment = new FakeEnvironment();
    const history = new BrowserNavigationHistory(environment);
    const reported: (NavigationState | null)[] = [];
    history.onPopState((value) => {
      reported.push(value);
    });

    environment.emit(state);
    environment.emit({ app: 'another-app', run: 'x' });
    environment.emit({ ...state, completed: 'yes' });

    expect(reported).toEqual([state, null, null]);
  });

  it('stops reporting after the subscription is removed', () => {
    const environment = new FakeEnvironment();
    const history = new BrowserNavigationHistory(environment);
    const reported: (NavigationState | null)[] = [];
    const unsubscribe = history.onPopState((value) => {
      reported.push(value);
    });

    unsubscribe();
    environment.emit(state);

    expect(reported).toEqual([]);
  });
});

describe('Browser history environment', () => {
  it('wraps state, writes, moves, and the popstate subscription', () => {
    const sourceWindow = new FakeWindow();
    const environment = browserHistoryEnvironment(sourceWindow);

    environment.history.replaceState(state, '');
    expect(sourceWindow.history.replaced).toEqual([state]);

    environment.history.pushState({ ...state, index: 3 }, '');
    expect(sourceWindow.history.pushed).toEqual([{ ...state, index: 3 }]);

    environment.history.go(-1);
    expect(sourceWindow.history.moves).toEqual([-1]);

    let reported: unknown;
    const unsubscribe = environment.subscribe(() => {
      reported = environment.history.state;
    });
    sourceWindow.emit(state);
    expect(reported).toBe(state);

    unsubscribe();
    sourceWindow.emit({ ...state, index: 4 });
    expect(reported).toBe(state);
  });
});
