/** A screen that the presenter can show. */
export interface OnboardingScreen {
  readonly element: HTMLElement;
  /** Called once the element is in the document and before the browser paints it. Everything the screen starts ends with the signal. */
  start(signal: AbortSignal): void;
}
