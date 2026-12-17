export function selectionMark(): HTMLSpanElement {
  const mark = document.createElement('span');
  mark.className = 'selection-mark';
  mark.setAttribute('aria-hidden', 'true');
  return mark;
}
