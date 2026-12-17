import { Decimal } from '../../domain/decimal/Decimal';

export interface JsonObject {
  [key: string]: JsonValue;
}

export type JsonValue =
  | null
  | boolean
  | string
  | Decimal
  | JsonValue[]
  | JsonObject;

export function isJsonObject(value: JsonValue): value is JsonObject {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Decimal)
  );
}
