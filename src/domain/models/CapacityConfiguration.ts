import { Decimal } from '../decimal/Decimal';
import { allServiceAreas } from './ServiceArea';
import type { ServiceArea } from './ServiceArea';
import { allTransportModes } from './TransportMode';
import type { TransportMode } from './TransportMode';

/**
 * The base throughput and the positive multiplier for every selectable option.
 */
export class CapacityConfiguration {
  readonly baseStopsPerHour: Decimal;
  readonly #transportMultipliers: ReadonlyMap<TransportMode, Decimal>;
  readonly #areaMultipliers: ReadonlyMap<ServiceArea, Decimal>;

  private constructor(
    baseStopsPerHour: Decimal,
    transportMultipliers: ReadonlyMap<TransportMode, Decimal>,
    areaMultipliers: ReadonlyMap<ServiceArea, Decimal>,
  ) {
    this.baseStopsPerHour = baseStopsPerHour;
    this.#transportMultipliers = transportMultipliers;
    this.#areaMultipliers = areaMultipliers;
    Object.freeze(this);
  }

  static create(
    baseStopsPerHour: Decimal,
    transportMultipliers: ReadonlyMap<TransportMode, Decimal>,
    areaMultipliers: ReadonlyMap<ServiceArea, Decimal>,
  ): CapacityConfiguration | null {
    if (!baseStopsPerHour.isPositive()) {
      return null;
    }
    if (transportMultipliers.size !== allTransportModes.length) {
      return null;
    }
    for (const transportMode of allTransportModes) {
      const multiplier = transportMultipliers.get(transportMode);
      if (!multiplier?.isPositive()) {
        return null;
      }
    }
    if (areaMultipliers.size !== allServiceAreas.length) {
      return null;
    }
    for (const serviceArea of allServiceAreas) {
      const multiplier = areaMultipliers.get(serviceArea);
      if (!multiplier?.isPositive()) {
        return null;
      }
    }

    return new CapacityConfiguration(
      baseStopsPerHour,
      new Map(transportMultipliers),
      new Map(areaMultipliers),
    );
  }

  transportMultiplier(transportMode: TransportMode): Decimal {
    return this.#transportMultipliers.get(transportMode) ?? Decimal.ZERO;
  }

  areaMultiplier(serviceArea: ServiceArea): Decimal {
    return this.#areaMultipliers.get(serviceArea) ?? Decimal.ZERO;
  }
}
