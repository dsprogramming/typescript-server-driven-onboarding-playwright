import { CapacityConfiguration } from '../../domain/models/CapacityConfiguration';
import { EquipmentConfiguration } from '../../domain/models/EquipmentConfiguration';
import type { EquipmentItem } from '../../domain/models/EquipmentItem';
import { OnboardingConfig } from '../../domain/models/OnboardingConfig';
import { WeeklyHoursBounds } from '../../domain/models/WeeklyHoursBounds';
import type { ConfigDTO } from '../dto/ConfigDTO';
import { assertSupportedVersion } from '../Contract';
import { DataValidationError } from '../DataValidationError';
import { equipmentItemFromWire } from './equipmentItemFromWire';
import { mappedToDomainKeys } from './mappedToDomainKeys';
import { serviceAreaFromWire } from './serviceAreaFromWire';
import { transportModeFromWire } from './transportModeFromWire';

export class ConfigMapper {
  map(dto: ConfigDTO): OnboardingConfig {
    assertSupportedVersion(dto.version);

    const bounds = WeeklyHoursBounds.create(
      dto.weeklyHours.minimum,
      dto.weeklyHours.maximum,
    );
    if (bounds === null) {
      throw new DataValidationError(
        'invalidHoursBounds',
        `${dto.weeklyHours.minimum.toString()}..${dto.weeklyHours.maximum.toString()}`,
      );
    }

    const requirements = mappedToDomainKeys(
      dto.equipmentRequirements,
      transportModeFromWire,
      (identifiers) => equipmentItems(identifiers),
    );
    const equipment = EquipmentConfiguration.create(requirements);
    if (equipment === null) {
      throw new DataValidationError(
        'invalidEquipmentRequirements',
        'The equipment requirements are incomplete or contain duplicates.',
      );
    }

    const transportMultipliers = mappedToDomainKeys(
      dto.capacity.transportMultipliers,
      transportModeFromWire,
      (value) => value,
    );
    const areaMultipliers = mappedToDomainKeys(
      dto.capacity.areaMultipliers,
      serviceAreaFromWire,
      (value) => value,
    );
    const capacity = CapacityConfiguration.create(
      dto.capacity.baseStopsPerHour,
      transportMultipliers,
      areaMultipliers,
    );
    if (capacity === null) {
      throw new DataValidationError(
        'invalidCapacity',
        'The capacity configuration is incomplete or contains a non-positive value.',
      );
    }

    return new OnboardingConfig(bounds, equipment, capacity);
  }
}

function equipmentItems(
  identifiers: readonly string[],
): readonly EquipmentItem[] {
  return identifiers.map((identifier) => {
    const item = equipmentItemFromWire(identifier);
    if (item === undefined) {
      throw new DataValidationError('unknownEquipmentItem', identifier);
    }
    return item;
  });
}
