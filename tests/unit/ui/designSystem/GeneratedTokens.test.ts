import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tokensCss } from '../../../../scripts/generate-tokens';

const css = tokensCss();
const [light = '', dark = ''] = css.split('@media');

describe('Generated token style sheet', () => {
  it('is up to date with the tokens; run `npm run generate:tokens` when it is not', () => {
    const committed = readFileSync(
      resolve(process.cwd(), 'src/ui/design-system/tokens/tokens.css'),
      'utf8',
    );
    expect(committed).toBe(css);
  });

  it('keeps the names of the design and switches a color in dark', () => {
    expect(light).toContain('--color-textPrimary: #12302E;');
    expect(dark).toContain('(prefers-color-scheme: dark)');
    expect(dark).toContain('--color-textPrimary: #EAF7F4;');
  });

  it('writes distances in pixels and text in rem, so only text follows the text size of the browser', () => {
    expect(light).toContain('--space-screenEdge: 24px;');
    expect(light).toContain(
      '--text-screenTitle: 800 2.125rem / 2.5rem var(--font-family);',
    );
    expect(light).toContain('--tracking-screenTitle: -0.025rem;');
  });

  it('gives an error the color the design borrows for it', () => {
    expect(light).toContain('--color-error: var(--color-icon);');
  });
});
