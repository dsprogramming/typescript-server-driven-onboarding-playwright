import { element } from '../element';

/** Small print under a card. */
export function noteText(text: string): HTMLParagraphElement {
  return element('p', { className: 'note-text', text });
}
