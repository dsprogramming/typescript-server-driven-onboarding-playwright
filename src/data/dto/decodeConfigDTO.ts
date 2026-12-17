import type { JsonValue } from '../json/JsonValue';
import {
  asDecimal,
  asDecimalRecord,
  asObject,
  asStringArrayRecord,
  required,
} from './decodeShape';
import type { CapacityDTO } from './CapacityDTO';
import type { ConfigDTO } from './ConfigDTO';

export function decodeConfigDTO(value: JsonValue): ConfigDTO {
  const root = asObject(value, 'config');
  const version = asDecimal(
    required(root, 'version', 'config'),
    'config.version',
  );

  const weeklyHours = asObject(
    required(root, 'weeklyHours', 'config'),
    'config.weeklyHours',
  );
  const bounds = {
    minimum: asDecimal(
      required(weeklyHours, 'minimum', 'config.weeklyHours'),
      'config.weeklyHours.minimum',
    ),
    maximum: asDecimal(
      required(weeklyHours, 'maximum', 'config.weeklyHours'),
      'config.weeklyHours.maximum',
    ),
  };

  const equipmentRequirements = asStringArrayRecord(
    required(root, 'equipmentRequirements', 'config'),
    'config.equipmentRequirements',
  );

  const capacity = asObject(
    required(root, 'capacity', 'config'),
    'config.capacity',
  );
  const capacityDTO: CapacityDTO = {
    baseStopsPerHour: asDecimal(
      required(capacity, 'baseStopsPerHour', 'config.capacity'),
      'config.capacity.baseStopsPerHour',
    ),
    transportMultipliers: asDecimalRecord(
      required(capacity, 'transportMultipliers', 'config.capacity'),
      'config.capacity.transportMultipliers',
    ),
    areaMultipliers: asDecimalRecord(
      required(capacity, 'areaMultipliers', 'config.capacity'),
      'config.capacity.areaMultipliers',
    ),
  };

  return {
    version,
    weeklyHours: bounds,
    equipmentRequirements,
    capacity: capacityDTO,
  };
}
