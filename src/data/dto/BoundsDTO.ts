import type { Decimal } from '../../domain/decimal/Decimal';

export interface BoundsDTO {
  readonly minimum: Decimal;
  readonly maximum: Decimal;
}
