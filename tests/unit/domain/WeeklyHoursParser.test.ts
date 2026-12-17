import { describe, expect, it } from 'vitest';
import type { WeeklyHoursError } from '../../../src/domain/useCases/WeeklyHoursError';
import {
  WeeklyHoursParser,
  type WeeklyHoursParseResult,
} from '../../../src/domain/useCases/WeeklyHoursParser';
import { weeklyHoursBounds } from './DomainFixtures';

function parse(
  text: string,
  bounds = weeklyHoursBounds(),
): WeeklyHoursParseResult {
  return new WeeklyHoursParser().parse(text, bounds);
}

function expectValue(result: WeeklyHoursParseResult) {
  if (!result.ok) {
    throw new Error(`Expected accepted input, got ${result.error.kind}.`);
  }
  return result.value;
}

function expectError(result: WeeklyHoursParseResult): WeeklyHoursError {
  if (result.ok) {
    throw new Error(
      `Expected rejected input, got ${result.value.value.toString()}.`,
    );
  }
  return result.error;
}

describe('Weekly-hours parsing', () => {
  it.each([
    ['12', '12'],
    ['12.5', '12.5'],
    ['12,5', '12.5'],
    ['12,50', '12.5'],
  ])('accepts %s with either decimal separator', (text, expected) => {
    expect(expectValue(parse(text)).value.toString()).toBe(expected);
  });

  it('ignores surrounding whitespace', () => {
    expect(expectValue(parse('  12.5  ')).value.toString()).toBe('12.5');
  });

  it.each(['', '   '])('reports an empty value for %j', (text) => {
    expect(expectError(parse(text))).toEqual({ kind: 'empty' });
  });

  it('rejects a partial number', () => {
    expect(expectError(parse('20hours'))).toEqual({ kind: 'notANumber' });
  });

  it.each(['1.2.5', '12,5.0', '12,,5'])(
    'rejects the repeated separators in %s',
    (text) => {
      expect(expectError(parse(text))).toEqual({ kind: 'notANumber' });
    },
  );

  it.each(['-5', '+5', '1e2', 'NaN', 'Infinity'])(
    'rejects the non-input %s',
    (text) => {
      expect(expectError(parse(text))).toEqual({ kind: 'notANumber' });
    },
  );

  it.each(['5', '60'])(
    'accepts the inclusive boundary value %s',
    (text) => {
      expect(expectValue(parse(text)).value.toString()).toBe(text);
    },
  );

  it.each(['2', '61'])(
    'rejects the out-of-bounds value %s',
    (text) => {
      const bounds = weeklyHoursBounds();
      const error = expectError(parse(text, bounds));

      expect(error).toEqual({ kind: 'outOfBounds', bounds });
    },
  );
});
