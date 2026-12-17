import type { CapacityConfiguration } from './CapacityConfiguration';
import type { EquipmentConfiguration } from './EquipmentConfiguration';
import type { WeeklyHoursBounds } from './WeeklyHoursBounds';

export class OnboardingConfig {
  readonly weeklyHoursBounds: WeeklyHoursBounds;
  readonly equipment: EquipmentConfiguration;
  readonly capacity: CapacityConfiguration;

  constructor(
    weeklyHoursBounds: WeeklyHoursBounds,
    equipment: EquipmentConfiguration,
    capacity: CapacityConfiguration,
  ) {
    this.weeklyHoursBounds = weeklyHoursBounds;
    this.equipment = equipment;
    this.capacity = capacity;
    Object.freeze(this);
  }
}
