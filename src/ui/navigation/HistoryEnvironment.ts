export interface HistoryLike {
  readonly state: unknown;
  replaceState(data: unknown, unused: string): void;
  pushState(data: unknown, unused: string): void;
  go(delta?: number): void;
}

export interface BrowserWindow {
  readonly history: HistoryLike;
  addEventListener(type: 'popstate', listener: () => void): void;
  removeEventListener(type: 'popstate', listener: () => void): void;
}

export interface HistoryEnvironment {
  readonly history: HistoryLike;
  subscribe(listener: () => void): () => void;
}

export function browserHistoryEnvironment(
  sourceWindow: BrowserWindow = globalThis.window,
): HistoryEnvironment {
  return {
    history: {
      get state() {
        return sourceWindow.history.state;
      },
      replaceState(data, unused) {
        sourceWindow.history.replaceState(data, unused);
      },
      pushState(data, unused) {
        sourceWindow.history.pushState(data, unused);
      },
      go(delta) {
        sourceWindow.history.go(delta);
      },
    },
    subscribe(listener) {
      sourceWindow.addEventListener('popstate', listener);
      return () => {
        sourceWindow.removeEventListener('popstate', listener);
      };
    },
  };
}
