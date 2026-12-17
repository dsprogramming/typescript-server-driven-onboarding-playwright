export const NAVIGATION_APP = 'routeready';

/**
 * The navigation metadata stored in one browser history entry.
 * It never contains an answer.
 */
export interface NavigationState {
  readonly app: typeof NAVIGATION_APP;
  /** Unique per page load and per run, so a reload cannot match old entries. */
  readonly run: string;
  readonly index: number;
  readonly screen: string;
  readonly completed: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isNavigationState(value: unknown): value is NavigationState {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value.app === NAVIGATION_APP &&
    typeof value.run === 'string' &&
    value.run.length > 0 &&
    typeof value.index === 'number' &&
    Number.isInteger(value.index) &&
    value.index >= 0 &&
    typeof value.screen === 'string' &&
    value.screen.length > 0 &&
    typeof value.completed === 'boolean'
  );
}
