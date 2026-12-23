import { element } from '../element';

/** The cards and the small print of one step, one under another. */
export function cardStack(children: readonly HTMLElement[]): HTMLDivElement {
  return element('div', { className: 'card-stack', children });
}
