import { decoration } from '../element';
import type { Icon } from './Icon';

export function iconElement(icon: Icon): HTMLSpanElement {
  return decoration(`icon ${icon}`);
}
