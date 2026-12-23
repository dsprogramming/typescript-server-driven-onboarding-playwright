import { decoration } from '../element';
import type { Illustration } from './Illustration';

/** Gives an element, and everything inside it, the size of a drawing. */
export function setIllustrationSize(
  target: HTMLElement,
  { width, height }: Pick<Illustration, 'width' | 'height'>,
): void {
  target.style.setProperty('--illustration-width', `${String(width)}px`);
  target.style.setProperty('--illustration-height', `${String(height)}px`);
}

export function illustrationElement(
  illustration: Illustration,
): HTMLSpanElement {
  const drawing = decoration(`illustration ${illustration.className}`);
  setIllustrationSize(drawing, illustration);
  return drawing;
}
