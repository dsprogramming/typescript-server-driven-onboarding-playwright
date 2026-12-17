import { Decimal } from '../../domain/decimal/Decimal';
import { DataValidationError } from '../DataValidationError';
import { isJsonObject, type JsonObject, type JsonValue } from '../json/JsonValue';

function invalidShape(path: string): never {
  throw new DataValidationError('invalidShape', path);
}

export function asObject(value: JsonValue, path: string): JsonObject {
  if (!isJsonObject(value)) {
    return invalidShape(path);
  }
  return value;
}

export function asString(value: JsonValue, path: string): string {
  if (typeof value !== 'string') {
    return invalidShape(path);
  }
  return value;
}

export function asDecimal(value: JsonValue, path: string): Decimal {
  if (!(value instanceof Decimal)) {
    return invalidShape(path);
  }
  return value;
}

export function asArray(
  value: JsonValue,
  path: string,
): readonly JsonValue[] {
  if (!Array.isArray(value)) {
    return invalidShape(path);
  }
  return value;
}

export function required(
  object: JsonObject,
  key: string,
  path: string,
): JsonValue {
  const value = object[key];
  if (value === undefined) {
    return invalidShape(`${path}.${key}`);
  }
  return value;
}

export function optional(
  object: JsonObject,
  key: string,
): JsonValue | undefined {
  return object[key];
}

export function asStringArray(
  value: JsonValue,
  path: string,
): readonly string[] {
  return asArray(value, path).map((item, index) =>
    asString(item, `${path}[${String(index)}]`),
  );
}

export function asStringArrayRecord(
  value: JsonValue,
  path: string,
): Readonly<Record<string, readonly string[]>> {
  const object = asObject(value, path);
  return Object.fromEntries(
    Object.entries(object).map(([key, item]) => [
      key,
      asStringArray(item, `${path}.${key}`),
    ]),
  );
}

export function asDecimalRecord(
  value: JsonValue,
  path: string,
): Readonly<Record<string, Decimal>> {
  const object = asObject(value, path);
  return Object.fromEntries(
    Object.entries(object).map(([key, item]) => [
      key,
      asDecimal(item, `${path}.${key}`),
    ]),
  );
}
