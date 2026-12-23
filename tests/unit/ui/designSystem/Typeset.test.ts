import { describe, expect, it } from 'vitest';
import {
  fittingPercent,
  textSizeOf,
} from '../../../../src/ui/design-system/typeset';

describe('Text size', () => {
  it.each([
    [12, 'default'],
    [16, 'default'],
    [17, 'larger'],
    [23, 'larger'],
    [24, 'accessibility'],
    [32, 'accessibility'],
  ] as const)('a root of %d pixels is %s', (rootFontSize, expected) => {
    expect(textSizeOf(rootFontSize)).toBe(expected);
  });
});

describe('Fitting a label', () => {
  it('keeps the full size when the label fits', () => {
    expect(fittingPercent(75, () => true)).toBe(100);
  });

  it('takes the largest size that fits', () => {
    expect(fittingPercent(75, (percent) => percent <= 88)).toBe(85);
  });

  it('tries the smallest size of the design before it gives up', () => {
    expect(fittingPercent(75, (percent) => percent <= 75)).toBe(75);
    expect(fittingPercent(80, (percent) => percent <= 75)).toBeNull();
  });
});
