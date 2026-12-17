import { describe, expect, it } from 'vitest';
import { countedNoun } from '../../../../src/ui/presentation/countedNoun';

describe('Counted noun copy', () => {
  it.each([
    [0, '0 stops'],
    [1, '1 stop'],
    [2, '2 stops'],
    [48, '48 stops'],
  ])('uses the singular form for exactly one with the number %d', (count, expected) => {
    expect(countedNoun(count, 'stop', 'stops')).toBe(expected);
  });

  it.each([
    [0n, '0 stops'],
    [1n, '1 stop'],
    [2n, '2 stops'],
    [48n, '48 stops'],
  ])('uses the singular form for exactly one with the bigint %s', (count, expected) => {
    expect(countedNoun(count, 'stop', 'stops')).toBe(expected);
  });

  it('uses the noun form for an equipment count', () => {
    expect(countedNoun(1, 'item', 'items')).toBe('1 item');
    expect(countedNoun(2, 'item', 'items')).toBe('2 items');
  });
});
