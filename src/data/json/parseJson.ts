import { Decimal } from '../../domain/decimal/Decimal';
import { DataValidationError } from '../DataValidationError';
import type { JsonObject, JsonValue } from './JsonValue';

/**
 * Reads JSON with its number tokens preserved as exact decimals.
 *
 * JSON.parse would turn a coefficient such as 0.29 into a binary floating-point
 * value before the domain ever saw it, so configuration uses this small reader.
 */
export function parseJson(text: string): JsonValue {
  return new JsonParser(text).parse();
}

class JsonParser {
  readonly #text: string;
  #index = 0;

  constructor(text: string) {
    this.#text = text;
  }

  parse(): JsonValue {
    this.#skipWhitespace();
    const value = this.#parseValue();
    this.#skipWhitespace();
    if (this.#index !== this.#text.length) {
      return this.#fail('Unexpected trailing content.');
    }
    return value;
  }

  #parseValue(): JsonValue {
    const character = this.#peek();
    if (character === undefined) {
      return this.#fail('Unexpected end of input.');
    }
    if (character === '{') {
      return this.#parseObject();
    }
    if (character === '[') {
      return this.#parseArray();
    }
    if (character === '"') {
      return this.#parseString();
    }
    if (character === 't') {
      return this.#parseLiteral('true', true);
    }
    if (character === 'f') {
      return this.#parseLiteral('false', false);
    }
    if (character === 'n') {
      return this.#parseLiteral('null', null);
    }
    if (character === '-' || this.#isDigit(character)) {
      return this.#parseNumber();
    }
    return this.#fail(`Unexpected token ${JSON.stringify(character)}.`);
  }

  #parseObject(): JsonObject {
    this.#index += 1;
    const result = Object.create(null) as JsonObject;
    this.#skipWhitespace();
    if (this.#peek() === '}') {
      this.#index += 1;
      return result;
    }

    for (;;) {
      this.#skipWhitespace();
      if (this.#peek() !== '"') {
        return this.#fail('Expected an object key.');
      }
      const key = this.#parseString();
      this.#skipWhitespace();
      if (this.#peek() !== ':') {
        return this.#fail('Expected a colon after the object key.');
      }
      this.#index += 1;
      this.#skipWhitespace();
      result[key] = this.#parseValue();
      this.#skipWhitespace();

      const delimiter = this.#peek();
      if (delimiter === '}') {
        this.#index += 1;
        return result;
      }
      if (delimiter !== ',') {
        return this.#fail('Expected a comma or a closing brace.');
      }
      this.#index += 1;
      this.#skipWhitespace();
      if (this.#peek() === '}') {
        return this.#fail('Trailing commas are not allowed.');
      }
    }
  }

  #parseArray(): JsonValue[] {
    this.#index += 1;
    const result: JsonValue[] = [];
    this.#skipWhitespace();
    if (this.#peek() === ']') {
      this.#index += 1;
      return result;
    }

    for (;;) {
      this.#skipWhitespace();
      result.push(this.#parseValue());
      this.#skipWhitespace();

      const delimiter = this.#peek();
      if (delimiter === ']') {
        this.#index += 1;
        return result;
      }
      if (delimiter !== ',') {
        return this.#fail('Expected a comma or a closing bracket.');
      }
      this.#index += 1;
      this.#skipWhitespace();
      if (this.#peek() === ']') {
        return this.#fail('Trailing commas are not allowed.');
      }
    }
  }

  #parseString(): string {
    if (this.#peek() !== '"') {
      return this.#fail('Expected a string.');
    }
    this.#index += 1;

    let result = '';
    for (;;) {
      const character = this.#peek();
      if (character === undefined) {
        return this.#fail('Unterminated string.');
      }
      if (character === '"') {
        this.#index += 1;
        return result;
      }
      if (character === '\\') {
        this.#index += 1;
        const escape = this.#peek();
        if (escape === undefined) {
          return this.#fail('Unterminated escape sequence.');
        }
        this.#index += 1;
        switch (escape) {
          case '"':
            result += '"';
            break;
          case '\\':
            result += '\\';
            break;
          case '/':
            result += '/';
            break;
          case 'b':
            result += '\b';
            break;
          case 'f':
            result += '\f';
            break;
          case 'n':
            result += '\n';
            break;
          case 'r':
            result += '\r';
            break;
          case 't':
            result += '\t';
            break;
          case 'u': {
            const hex = this.#text.slice(this.#index, this.#index + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
              return this.#fail('Invalid Unicode escape.');
            }
            result += String.fromCharCode(Number.parseInt(hex, 16));
            this.#index += 4;
            break;
          }
          default:
            return this.#fail('Invalid escape sequence.');
        }
        continue;
      }
      if (character.charCodeAt(0) < 0x20) {
        return this.#fail('Unescaped control character in string.');
      }
      result += character;
      this.#index += 1;
    }
  }

  #parseNumber(): Decimal {
    const start = this.#index;
    if (this.#peek() === '-') {
      this.#index += 1;
    }

    const firstDigit = this.#peek();
    if (firstDigit === '0') {
      this.#index += 1;
      if (this.#isDigit(this.#peek())) {
        return this.#fail('Leading zeros are not allowed in numbers.');
      }
    } else if (this.#isDigit(firstDigit)) {
      this.#consumeDigits();
    } else {
      return this.#fail('Expected a digit.');
    }

    if (this.#peek() === '.') {
      this.#index += 1;
      if (!this.#isDigit(this.#peek())) {
        return this.#fail('Expected a digit after the decimal point.');
      }
      this.#consumeDigits();
    }

    const exponentMarker = this.#peek();
    if (exponentMarker === 'e' || exponentMarker === 'E') {
      this.#index += 1;
      const sign = this.#peek();
      if (sign === '+' || sign === '-') {
        this.#index += 1;
      }
      if (!this.#isDigit(this.#peek())) {
        return this.#fail('Expected an exponent digit.');
      }
      this.#consumeDigits();
    }

    const value = Decimal.parse(this.#text.slice(start, this.#index));
    if (value === null) {
      return this.#fail('Invalid number.');
    }
    return value;
  }

  #parseLiteral<Value extends JsonValue>(
    literal: string,
    value: Value,
  ): Value {
    if (!this.#text.startsWith(literal, this.#index)) {
      return this.#fail(`Expected ${literal}.`);
    }
    this.#index += literal.length;
    return value;
  }

  #consumeDigits(): void {
    while (this.#isDigit(this.#peek())) {
      this.#index += 1;
    }
  }

  #skipWhitespace(): void {
    for (;;) {
      const character = this.#peek();
      if (
        character === ' ' ||
        character === '\t' ||
        character === '\n' ||
        character === '\r'
      ) {
        this.#index += 1;
      } else {
        return;
      }
    }
  }

  #peek(): string | undefined {
    return this.#text[this.#index];
  }

  #isDigit(character: string | undefined): boolean {
    return (
      character !== undefined &&
      character >= '0' &&
      character <= '9'
    );
  }

  #fail(message: string): never {
    throw new DataValidationError(
      'jsonSyntax',
      `${message} At position ${String(this.#index)}.`,
    );
  }
}
