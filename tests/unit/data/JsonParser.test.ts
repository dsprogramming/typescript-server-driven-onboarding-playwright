import { describe, expect, it } from 'vitest';
import { DataValidationError } from '../../../src/data/DataValidationError';
import {
  isJsonObject,
  type JsonObject,
  type JsonValue,
} from '../../../src/data/json/JsonValue';
import { parseJson } from '../../../src/data/json/parseJson';
import { Decimal } from '../../../src/domain/decimal/Decimal';

function asJsonObject(value: JsonValue | undefined): JsonObject {
  if (value === undefined || !isJsonObject(value)) {
    throw new Error('The test fixture is not a JSON object.');
  }
  return value;
}

function asDecimal(value: JsonValue | undefined): Decimal {
  if (value === undefined || !(value instanceof Decimal)) {
    throw new Error('The test fixture is not a decimal.');
  }
  return value;
}

describe('Lossless JSON parsing', () => {
  it('keeps every number as an exact decimal', () => {
    const root = asJsonObject(
      parseJson('{"base":2.4,"area":0.29,"version":1,"scale":1.2e-3}'),
    );

    expect(asDecimal(root.base).toString()).toBe('2.4');
    expect(asDecimal(root.area).toString()).toBe('0.29');
    expect(asDecimal(root.version).toString()).toBe('1');
    expect(asDecimal(root.scale).toString()).toBe('0.0012');
  });

  it('reads arrays, strings, booleans, and null', () => {
    const value = parseJson(
      ' [ null , true , false , "text" , 12 , [ 1 ] , { "a" : 2 } ] ',
    );
    if (!Array.isArray(value)) {
      throw new Error('The test fixture is not a JSON array.');
    }

    expect(value[0]).toBeNull();
    expect(value[1]).toBe(true);
    expect(value[2]).toBe(false);
    expect(value[3]).toBe('text');
    expect(asDecimal(value[4]).toString()).toBe('12');
    expect(isJsonObject(value[6] ?? null)).toBe(true);
  });

  it('decodes JSON string escapes', () => {
    const text = String.raw`"line\nquote\"slash\\tab\tunicode\u0041"`;

    expect(parseJson(text)).toBe('line\nquote"slash\\tab\tunicodeA');
  });

  it('ignores the whitespace JSON permits', () => {
    const root = asJsonObject(
      parseJson('\n\t { "minimum" : 5 , "maximum" : 60 } \r\n'),
    );

    expect(asDecimal(root.minimum).toString()).toBe('5');
    expect(asDecimal(root.maximum).toString()).toBe('60');
  });

  it.each([
    '',
    ' ',
    '{',
    '[',
    '{"a":}',
    '[1,]',
    '{"a":1,}',
    '01',
    '1.',
    '1e',
    '+1',
    '.5',
    'tru',
    '"unterminated',
    '"bad\\q"',
    'null x',
    '{"a": 1}{',
  ])('rejects malformed JSON %j', (text) => {
    expect(() => parseJson(text)).toThrow(DataValidationError);
  });

  it('labels a syntax failure as jsonSyntax', () => {
    try {
      parseJson('{"a":}');
      throw new Error('The malformed fixture should have failed.');
    } catch (error) {
      expect(error).toBeInstanceOf(DataValidationError);
      if (error instanceof DataValidationError) {
        expect(error.kind).toBe('jsonSyntax');
      }
    }
  });
});
