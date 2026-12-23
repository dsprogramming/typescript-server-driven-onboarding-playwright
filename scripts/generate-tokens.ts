import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Illustration } from '../src/ui/design-system/artwork/Illustration.ts';
import {
  color,
  focusRing,
  iconCircle,
  motion,
  radius,
  scene,
  sceneBehindTitle,
  size,
  spacing,
  textStyle,
  type ColorPair,
} from '../src/ui/design-system/tokens/tokens.ts';

/** The text size a browser starts with, which `rem` is measured against. */
const DEFAULT_TEXT_SIZE = 16;

const px = (value: number): string => `${String(value)}px`;
const rem = (value: number): string =>
  value === 0 ? '0' : `${String(value / DEFAULT_TEXT_SIZE)}rem`;

type Declaration = readonly [name: string, value: string];

function colors(appearance: keyof ColorPair): Declaration[] {
  return Object.entries(color).map(([name, pair]) => [
    `color-${name}`,
    pair[appearance],
  ]);
}

function lengths(
  prefix: string,
  values: Readonly<Record<string, number>>,
): Declaration[] {
  return Object.entries(values).map(([name, value]) => [
    `${prefix}-${name}`,
    px(value),
  ]);
}

/** The numbers of a scene have no unit, because the area decides how large one unit is. */
function scenes(): Declaration[] {
  const { townOpacity, ...lengthsBehindTitle } = sceneBehindTitle;
  const { sceneSkyline, sceneSky } = Illustration;
  return [
    ...Object.entries({
      ...scene,
      'skyline-width': sceneSkyline.width,
      'skyline-height': sceneSkyline.height,
      'sky-width': sceneSky.width,
      'sky-height': sceneSky.height,
    }).map(([name, value]): Declaration => [`scene-${name}`, String(value)]),
    ...lengths('sceneBehindTitle', lengthsBehindTitle),
    ['sceneBehindTitle-townOpacity', String(townOpacity)],
  ];
}

function textStyles(): Declaration[] {
  return Object.entries(textStyle).flatMap(([name, style]): Declaration[] => [
    [
      `text-${name}`,
      `${String(style.weight)} ${rem(style.fontSize)} / ${rem(style.lineHeight)} var(--font-family)`,
    ],
    [`tracking-${name}`, rem(style.tracking)],
    [`line-${name}`, rem(style.lineHeight)],
  ]);
}

function iconCircles(): Declaration[] {
  return Object.entries(iconCircle).flatMap(([name, circle]): Declaration[] => [
    [`iconCircle-${name}`, px(circle.diameter)],
    [`iconCircle-${name}-icon`, px(circle.icon)],
  ]);
}

function block(declarations: readonly Declaration[], indent: string): string {
  return declarations
    .map(([name, value]) => `${indent}--${name}: ${value};`)
    .join('\n');
}

/** The tokens as custom properties, with the same names as in the design. */
export function tokensCss(): string {
  const light: Declaration[] = [
    ...colors('light'),
    // The design has no error color and borrows this one, which passes the contrast check.
    ['color-error', 'var(--color-icon)'],
    ...textStyles(),
    ...lengths('space', spacing),
    ...lengths('radius', radius),
    ...lengths('size', size),
    ...iconCircles(),
    ...lengths('focus', focusRing),
    ...scenes(),
    ['motion-selection', `${String(motion.selectionSeconds)}s`],
    ['motion-pressedOpacity', String(motion.pressedOpacity)],
    ['motion-spin', `${String(motion.spinSeconds)}s`],
    ['motion-step', `${String(motion.stepSeconds)}s`],
  ];
  return `/* Generated from tokens.ts by \`npm run generate:tokens\`. Do not edit. */

:root {
  color-scheme: light dark;
${block(light, '  ')}
}

@media (prefers-color-scheme: dark) {
  :root {
${block(colors('dark'), '    ')}
  }
}
`;
}

const entryPoint = process.argv[1];
if (
  entryPoint !== undefined &&
  import.meta.url === pathToFileURL(entryPoint).href
) {
  writeFileSync(
    resolve(
      import.meta.dirname,
      '../src/ui/design-system/tokens/tokens.css',
    ),
    tokensCss(),
  );
}
