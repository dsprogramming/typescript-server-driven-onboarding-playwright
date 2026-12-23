import type { Illustration } from '../artwork/Illustration';
import {
  illustrationElement,
  setIllustrationSize,
} from '../artwork/illustrationElement';
import { element } from '../element';
import { bigNumber, type BigNumberOptions } from './BigNumber';

/** The one card that stands out: a caption, a large value, and a drawing in the corner when there is room for it. */
export function highlightCard(
  number: BigNumberOptions,
  illustration: Illustration,
): HTMLDivElement {
  const surface = element('div', {
    className: 'highlight-card__surface',
    children: [illustrationElement(illustration), bigNumber(number)],
  });
  setIllustrationSize(surface, illustration);
  return element('div', { className: 'highlight-card', children: [surface] });
}
