const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

export type IconName =
  | 'sliders'
  | 'personCheck'
  | 'map'
  | 'box'
  | 'phone'
  | 'helmet'
  | 'reflective'
  | 'document'
  | 'seal';

function appendPath(svg: SVGSVGElement, d: string): void {
  const path = document.createElementNS(SVG_NAMESPACE, 'path');
  path.setAttribute('d', d);
  svg.append(path);
}

function appendLine(
  svg: SVGSVGElement,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  const line = document.createElementNS(SVG_NAMESPACE, 'line');
  line.setAttribute('x1', String(x1));
  line.setAttribute('y1', String(y1));
  line.setAttribute('x2', String(x2));
  line.setAttribute('y2', String(y2));
  svg.append(line);
}

function appendCircle(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  radius: number,
  filled = false,
): void {
  const circle = document.createElementNS(SVG_NAMESPACE, 'circle');
  circle.setAttribute('cx', String(cx));
  circle.setAttribute('cy', String(cy));
  circle.setAttribute('r', String(radius));
  if (filled) {
    circle.setAttribute('fill', 'currentColor');
    circle.setAttribute('stroke', 'none');
  }
  svg.append(circle);
}

function appendRect(
  svg: SVGSVGElement,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const rect = document.createElementNS(SVG_NAMESPACE, 'rect');
  rect.setAttribute('x', String(x));
  rect.setAttribute('y', String(y));
  rect.setAttribute('width', String(width));
  rect.setAttribute('height', String(height));
  rect.setAttribute('rx', String(radius));
  svg.append(rect);
}

/**
 * A small decorative line icon. The artwork substitutes for the iOS SF Symbols
 * without adding an icon dependency; the label beside it carries the meaning.
 */
export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('class', 'glyph');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  switch (name) {
    case 'sliders':
      appendLine(svg, 3, 7, 21, 7);
      appendLine(svg, 3, 12, 21, 12);
      appendLine(svg, 3, 17, 21, 17);
      appendCircle(svg, 9, 7, 2, true);
      appendCircle(svg, 15, 12, 2, true);
      appendCircle(svg, 7, 17, 2, true);
      break;
    case 'personCheck':
      appendCircle(svg, 9, 8, 3);
      appendPath(svg, 'M3 20c0-3 2.7-5 6-5s6 2 6 5');
      appendPath(svg, 'M15 10l2 2 4-4');
      break;
    case 'map':
      appendPath(svg, 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z');
      appendLine(svg, 9, 3, 9, 18);
      appendLine(svg, 15, 6, 15, 21);
      break;
    case 'box':
      appendPath(svg, 'M3 7l9-4 9 4-9 4z');
      appendPath(svg, 'M3 7v10l9 4 9-4V7');
      appendLine(svg, 12, 11, 12, 21);
      break;
    case 'phone':
      appendRect(svg, 7, 2, 10, 20, 2);
      appendLine(svg, 11, 18, 13, 18);
      break;
    case 'helmet':
      appendPath(svg, 'M4 15a8 8 0 0 1 16 0v2H4z');
      appendPath(svg, 'M9 15v-3a3 3 0 0 1 6 0v3');
      break;
    case 'reflective':
      appendCircle(svg, 13, 4, 2);
      appendPath(svg, 'M12 7v5');
      appendPath(svg, 'M9 9l6-1');
      appendPath(svg, 'M12 12l-3 7');
      appendPath(svg, 'M12 12l3 7');
      break;
    case 'document':
      appendRect(svg, 5, 3, 14, 18, 2);
      appendLine(svg, 8, 8, 16, 8);
      appendLine(svg, 8, 12, 16, 12);
      appendLine(svg, 8, 16, 14, 16);
      break;
    case 'seal':
      appendCircle(svg, 12, 12, 9);
      appendPath(svg, 'M8 12l3 3 5-6');
      break;
  }

  return svg;
}
