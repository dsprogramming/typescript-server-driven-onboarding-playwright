import type { NavigationState } from './NavigationState';

export type NavigationHistoryListener = (
  state: NavigationState | null,
) => void;

/**
 * The browser-history seam. The coordinator owns navigation semantics; this
 * seam only replaces, pushes, moves, and reports the current entry.
 */
export interface NavigationHistory {
  replace(state: NavigationState): void;
  push(state: NavigationState): void;
  go(delta: number): void;
  onPopState(listener: NavigationHistoryListener): () => void;
}
