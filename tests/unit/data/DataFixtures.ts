import { expect } from 'vitest';
import type { ConfigDTO } from '../../../src/data/dto/ConfigDTO';
import { decodeConfigDTO } from '../../../src/data/dto/decodeConfigDTO';
import type { FlowDTO } from '../../../src/data/dto/FlowDTO';
import { decodeFlowDTO } from '../../../src/data/dto/decodeFlowDTO';
import { parseJson } from '../../../src/data/json/parseJson';
import {
  DataValidationError,
  type DataValidationErrorKind,
} from '../../../src/data/DataValidationError';
import { Decimal } from '../../../src/domain/decimal/Decimal';

export function decimal(text: string): Decimal {
  const value = Decimal.parse(text);
  if (value === null) {
    throw new Error(`The test fixture "${text}" is not a decimal.`);
  }
  return value;
}

export function flowDTO(text: string): FlowDTO {
  return decodeFlowDTO(parseJson(text));
}

export function configDTO(text: string): ConfigDTO {
  return decodeConfigDTO(parseJson(text));
}

export function expectDataError(
  callback: () => void,
  kind: DataValidationErrorKind,
): DataValidationError {
  try {
    callback();
  } catch (error) {
    expect(error).toBeInstanceOf(DataValidationError);
    if (error instanceof DataValidationError) {
      expect(error.kind).toBe(kind);
      return error;
    }
    throw error;
  }
  throw new Error(`Expected a ${kind} data-validation error.`);
}
