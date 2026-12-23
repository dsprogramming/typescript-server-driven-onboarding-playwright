import { element } from '../element';

export interface BigNumberOptions {
  readonly caption: string;
  readonly value: string;
  readonly testId?: string;
}

/** A caption above a large value. The card around it gives both their colors. */
export function bigNumber(options: BigNumberOptions): HTMLDivElement {
  return element('div', {
    className: 'big-number',
    children: [
      element('p', { className: 'big-number__caption', text: options.caption }),
      element('p', {
        className: 'big-number__value',
        text: options.value,
        ...(options.testId !== undefined && { testId: options.testId }),
      }),
    ],
  });
}
