import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { textStyle } from '../../../../src/ui/design-system/tokens/tokens';

const font = readFileSync(
  resolve(process.cwd(), 'src/ui/design-system/fonts/nunito.ttf'),
);

/** Reads the range of the weight axis from the `fvar` table of a TrueType file. */
function weightRange(file: Buffer): readonly [number, number] {
  const tableCount = file.readUInt16BE(4);
  for (let table = 0; table < tableCount; table += 1) {
    const record = 12 + table * 16;
    if (file.toString('latin1', record, record + 4) !== 'fvar') continue;
    const start = file.readUInt32BE(record + 8);
    const axes = start + file.readUInt16BE(start + 4);
    const axisCount = file.readUInt16BE(start + 8);
    const axisSize = file.readUInt16BE(start + 10);
    for (let axis = 0; axis < axisCount; axis += 1) {
      const entry = axes + axis * axisSize;
      if (file.toString('latin1', entry, entry + 4) === 'wght') {
        return [file.readInt32BE(entry + 4) / 65536, file.readInt32BE(entry + 12) / 65536];
      }
    }
  }
  throw new Error('The font has no weight axis.');
}

describe('Nunito', () => {
  it('is one variable file that covers every weight of the design', () => {
    const [lightest, heaviest] = weightRange(font);
    for (const { weight } of Object.values(textStyle)) {
      expect(weight).toBeGreaterThanOrEqual(lightest);
      expect(weight).toBeLessThanOrEqual(heaviest);
    }
  });

  it('ships with its license', () => {
    const license = readFileSync(
      resolve(process.cwd(), 'public/licenses/Nunito-OFL.txt'),
      'utf8',
    );
    expect(license).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });
});
