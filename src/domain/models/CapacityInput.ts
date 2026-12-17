import type { ServiceArea } from './ServiceArea';
import type { TransportMode } from './TransportMode';
import type { WeeklyHours } from './WeeklyHours';

/**
 * The complete set of answers a capacity estimate needs.
 */
export class CapacityInput {
  readonly transportMode: TransportMode;
  readonly serviceArea: ServiceArea;
  readonly weeklyHours: WeeklyHours;

  constructor(
    transportMode: TransportMode,
    serviceArea: ServiceArea,
    weeklyHours: WeeklyHours,
  ) {
    this.transportMode = transportMode;
    this.serviceArea = serviceArea;
    this.weeklyHours = weeklyHours;
    Object.freeze(this);
  }
}
