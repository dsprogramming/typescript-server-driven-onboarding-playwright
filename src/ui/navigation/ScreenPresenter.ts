import type { NavigationScreen } from './NavigationScreen';

/**
 * Shows the screen the coordinator has just built. Keeping it behind this seam
 * lets the coordinator be tested without a DOM.
 */
export interface ScreenPresenter<Content = unknown> {
  show(screen: NavigationScreen<Content>): void;
}
