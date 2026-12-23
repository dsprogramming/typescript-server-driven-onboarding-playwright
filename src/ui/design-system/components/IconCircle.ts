import type { Icon } from '../artwork/Icon';
import { iconElement } from '../artwork/iconElement';
import { decoration } from '../element';
import type { IconCircleSize } from '../tokens/tokens';

/** A tinted icon on a round background. The control around it decides when it looks selected. */
export function iconCircle(icon: Icon, size: IconCircleSize): HTMLSpanElement {
  return decoration(`icon-circle icon-circle--${size}`, [iconElement(icon)]);
}
