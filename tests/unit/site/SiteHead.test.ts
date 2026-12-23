import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { color } from '../../../src/ui/design-system/tokens/tokens';

const read = (path: string): Buffer => readFileSync(resolve(process.cwd(), path));

describe.each(['index.html', 'design-kit/index.html'])('The head of %s', (page) => {
  const html = read(page).toString('utf8');

  it('starts in the light or dark color of the screens, before any style arrives', () => {
    expect(html).toContain('<meta name="color-scheme" content="light dark" />');
    for (const scheme of ['light', 'dark'] as const) {
      expect(html).toContain(
        `<meta name="theme-color" media="(prefers-color-scheme: ${scheme})" content="${color.background[scheme]}" />`,
      );
    }
  });

  it('names an icon for a tab and one for a home screen', () => {
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />');
    expect(html).toContain('<link rel="apple-touch-icon" href="%BASE_URL%apple-touch-icon.png" />');
  });
});

describe('The site icon', () => {
  it('stands on the launch color, light and dark', () => {
    const [light = '', dark = ''] = read('public/favicon.svg').toString('utf8').split('prefers-color-scheme: dark');
    expect(light).toContain(`.ground { fill: ${color.launchBackground.light} }`);
    expect(dark).toContain(`.ground { fill: ${color.launchBackground.dark} }`);
  });

  it('is an opaque square of 180 for a home screen, because iOS draws black behind transparency', () => {
    const png = read('public/apple-touch-icon.png');
    expect(png.toString('latin1', 1, 4)).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
    expect(png.readUInt8(25), 'color type 2 has no alpha channel').toBe(2);
  });
});
