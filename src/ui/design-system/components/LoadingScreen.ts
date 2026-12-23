import { decoration, element } from '../element';

/** A whole window that says what the person waits for. A screen reader announces it once. */
export function loadingScreen(message: string): HTMLElement {
  return element('main', {
    className: 'loading',
    attributes: { role: 'status', 'aria-live': 'polite', 'aria-busy': 'true' },
    children: [
      decoration('loading__spinner'),
      element('p', { className: 'loading__message', text: message }),
    ],
  });
}
