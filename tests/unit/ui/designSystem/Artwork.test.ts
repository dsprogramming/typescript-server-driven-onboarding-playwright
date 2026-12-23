import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { Icon } from '../../../../src/ui/design-system/artwork/Icon';
import {
  emptyTopAt,
  heightAt,
  Illustration,
} from '../../../../src/ui/design-system/artwork/Illustration';

const artwork = resolve(process.cwd(), 'src/ui/design-system/artwork');
const read = (...path: string[]): string =>
  readFileSync(join(artwork, ...path), 'utf8');

const iconFiles = readdirSync(join(artwork, 'icons'));
const illustrationFiles = readdirSync(join(artwork, 'illustrations'));

/** Maps each class of a style sheet part to the file it draws. */
function drawnFiles(css: string): Map<string, string> {
  return new Map(
    Array.from(
      css.matchAll(/\.([\w-]+) \{\s*(?:mask|background)-image: url\("\.\/([^"]+)"\)/g),
      ([, name = '', file = '']) => [name, file],
    ),
  );
}

describe('Icons', () => {
  it('has the 17 icons of the design', () => {
    expect(Object.keys(Icon)).toEqual([
      'back', 'bag', 'bicycle', 'car', 'check', 'city', 'clock', 'document',
      'helmet', 'house', 'map', 'mix', 'phone', 'privacy', 'scooter',
      'sliders', 'vest',
    ]);
    expect(iconFiles.sort()).toEqual(
      Object.keys(Icon).map((name) => `${name}.svg`),
    );
  });

  it.each(Object.entries(Icon))('draws %s from its own file', (name, token) => {
    expect(drawnFiles(read('icons.css')).get(token)).toBe(`icons/${name}.svg`);
  });

  it.each(iconFiles)('%s stays on the 24-pixel grid with one color', (file) => {
    const svg = read('icons', file);
    expect(svg).toContain('viewBox="0 0 24 24"');
    expect(new Set(svg.match(/#[0-9A-Fa-f]{6}/g))).toEqual(new Set(['#000000']));
  });
});

/** The table in section 7 of the iOS `DESIGN-SYSTEM.md`, and whether the design draws a dark version. */
const specification: readonly (readonly [
  keyof typeof Illustration,
  string,
  number,
  number,
  boolean,
])[] = [
  ['welcome', 'welcome', 390, 300, true],
  ['serviceArea', 'service-area', 390, 150, true],
  ['availability', 'availability', 200, 190, true],
  ['parcel', 'parcel', 124, 124, false],
  ['ready', 'ready', 390, 230, true],
  ['sceneParcel', 'scene-parcel', 208, 152, true],
  ['sceneParcelMoving', 'scene-parcel-moving', 224, 152, true],
  ['sceneCar', 'scene-car', 273, 154, true],
  ['sceneReady', 'scene-ready', 390, 204, true],
  ['sceneSkyline', 'scene-skyline', 390, 116, true],
  ['sceneSky', 'scene-sky', 180, 80, true],
];

describe('Illustrations', () => {
  const [lightCss = '', darkCss = ''] = read('illustrations.css').split(
    '@media (prefers-color-scheme: dark)',
  );

  it('has exactly the illustrations of the design', () => {
    expect(Object.keys(Illustration)).toEqual(
      specification.map(([token]) => token),
    );
    expect(illustrationFiles.sort()).toEqual(
      specification
        .flatMap(([, file, , , hasDark]) =>
          hasDark ? [`${file}-dark.svg`, `${file}-light.svg`] : [`${file}.svg`],
        )
        .sort(),
    );
  });

  it.each(specification)(
    '%s has its size and switches to its dark file',
    (token, file, width, height, hasDark) => {
      const illustration = Illustration[token];
      expect(illustration).toMatchObject({ width, height });
      const light = hasDark ? `${file}-light.svg` : `${file}.svg`;
      expect(drawnFiles(lightCss).get(illustration.className)).toBe(
        `illustrations/${light}`,
      );
      expect(drawnFiles(darkCss).get(illustration.className)).toBe(
        hasDark ? `illustrations/${file}-dark.svg` : undefined,
      );
    },
  );

  it.each(specification)(
    '%s keeps the shape of its drawing',
    (token, file, width, height, hasDark) => {
      const svg = read('illustrations', hasDark ? `${file}-light.svg` : `${file}.svg`);
      const [, drawnWidth, drawnHeight] =
        /viewBox="\S+ \S+ (\S+) (\S+)"/.exec(svg) ?? [];
      expect(Number(drawnWidth) / Number(drawnHeight)).toBeCloseTo(
        width / height,
        1,
      );
      expect(Illustration[token].width).toBe(width);
    },
  );

  it('scales only the artwork that spans the screen', () => {
    expect(heightAt(Illustration.welcome, 780)).toBe(600);
    expect(heightAt(Illustration.availability, 780)).toBe(190);
    expect(emptyTopAt(Illustration.serviceArea, 390)).toBe(40);
    expect(emptyTopAt(Illustration.serviceArea, 780)).toBe(80);
    expect(emptyTopAt(Illustration.welcome, 390)).toBe(0);
  });
});

describe('Artwork files', () => {
  const all = [
    ...iconFiles.map((file) => read('icons', file)),
    ...illustrationFiles.map((file) => read('illustrations', file)),
  ];

  it('contains plain shapes only, so nothing in a file can run or load', () => {
    for (const svg of all) {
      expect(svg).not.toMatch(/<(script|style|text|image|foreignObject|filter|mask|use)\b|\son\w+=|href=|style=/);
    }
  });

  it('stays small enough to travel inside the style sheet', () => {
    expect(gzipSync(all.join('')).length).toBeLessThan(8 * 1024);
  });
});
