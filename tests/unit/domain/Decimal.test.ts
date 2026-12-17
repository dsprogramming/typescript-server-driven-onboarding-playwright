import { describe, expect, it } from 'vitest';
import { Decimal } from '../../../src/domain/decimal/Decimal';

function parse(text: string): Decimal {
  const value = Decimal.parse(text);
  if (value === null) {
    throw new Error(`The test fixture "${text}" is not a decimal.`);
  }
  return value;
}

describe('Exact decimal', () => {
  it.each([
    ['12', '12'],
    ['12.5', '12.5'],
    ['12.50', '12.5'],
    ['00012.500', '12.5'],
    ['0.85', '0.85'],
    ['0.00', '0'],
    ['-0.0', '0'],
    ['.5', '0.5'],
    ['5.', '5'],
    ['+12.5', '12.5'],
    ['-12.5', '-12.5'],
    ['1e3', '1000'],
    ['1.2e3', '1200'],
    ['1.2e-3', '0.0012'],
    ['2.4E+1', '24'],
  ])('parses and renders %s as %s', (text, expected) => {
    expect(parse(text).toString()).toBe(expected);
  });

  it.each([
    [''],
    [' '],
    ['12hours'],
    ['1.2.5'],
    ['12,5'],
    ['.'],
    ['e3'],
    ['1e'],
    ['1e+'],
    ['--1'],
    ['1_000'],
    ['NaN'],
    ['Infinity'],
  ])('rejects the malformed value %s', (text) => {
    expect(Decimal.parse(text)).toBeNull();
  });

  it('compares values without depending on their stored scale', () => {
    expect(parse('0.85').equals(parse('0.850'))).toBe(true);
    expect(parse('12.5').compare(parse('12.49'))).toBe(1);
    expect(parse('12.49').compare(parse('12.5'))).toBe(-1);
    expect(parse('-1').compare(parse('-2'))).toBe(1);
  });

  it('multiplies the bundled capacity coefficients exactly', () => {
    const estimate = parse('20')
      .multiply(parse('2.4'))
      .multiply(parse('0.85'))
      .multiply(parse('1.2'));

    expect(estimate.toString()).toBe('48.96');
    expect(estimate.floorToBigInt()).toBe(48n);
  });

  it('multiplies a capacity that round-to-nearest would overstate', () => {
    const estimate = parse('20')
      .multiply(parse('2.5'))
      .multiply(parse('1.2'))
      .multiply(parse('1.1'));

    expect(estimate.toString()).toBe('66');
    expect(estimate.floorToBigInt()).toBe(66n);
  });

  it('avoids the binary floating-point trap that would floor 0.29 times 100 to 28', () => {
    // 0.29 * 100 is 28.999999999999996 in binary floating point, so Math.floor reports 28.
    expect(Math.floor(0.29 * 100)).toBe(28);

    const estimate = parse('0.29').multiply(parse('100'));

    expect(estimate.toString()).toBe('29');
    expect(estimate.floorToBigInt()).toBe(29n);
  });

  it('floors fractional values once and rounds negative values toward negative infinity', () => {
    expect(parse('48.96').floorToBigInt()).toBe(48n);
    expect(parse('23.5').floorToBigInt()).toBe(23n);
    expect(parse('12').floorToBigInt()).toBe(12n);
    expect(parse('0.000').floorToBigInt()).toBe(0n);
    expect(parse('-1.2').floorToBigInt()).toBe(-2n);
  });

  it('recognises positive and zero values', () => {
    expect(parse('0.01').isPositive()).toBe(true);
    expect(parse('0').isPositive()).toBe(false);
    expect(parse('-0.01').isPositive()).toBe(false);
    expect(parse('0.000').isZero()).toBe(true);
    expect(parse('0.001').isZero()).toBe(false);
    expect(Decimal.ONE.toString()).toBe('1');
  });
});
