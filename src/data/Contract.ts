import { Decimal } from '../domain/decimal/Decimal';
import { DataValidationError } from './DataValidationError';

export function assertSupportedVersion(version: Decimal): void {
  if (!version.equals(Decimal.ONE)) {
    throw new DataValidationError('unsupportedVersion', version.toString());
  }
}
