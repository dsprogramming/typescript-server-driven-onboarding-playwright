import type { Decimal } from '../../domain/decimal/Decimal';

export interface CapacityDTO {
  readonly baseStopsPerHour: Decimal;
  readonly transportMultipliers: Readonly<Record<string, Decimal>>;
  readonly areaMultipliers: Readonly<Record<string, Decimal>>;
}
