import type { Decimal } from '../../domain/decimal/Decimal';
import type { BoundsDTO } from './BoundsDTO';
import type { CapacityDTO } from './CapacityDTO';

export interface ConfigDTO {
  readonly version: Decimal;
  readonly weeklyHours: BoundsDTO;
  readonly equipmentRequirements: Readonly<
    Record<string, readonly string[]>
  >;
  readonly capacity: CapacityDTO;
}
