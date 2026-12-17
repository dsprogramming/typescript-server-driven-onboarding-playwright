import { Decimal } from '../../../src/domain/decimal/Decimal';
import { CapacityConfiguration } from '../../../src/domain/models/CapacityConfiguration';
import { EquipmentConfiguration } from '../../../src/domain/models/EquipmentConfiguration';
import { EquipmentItem } from '../../../src/domain/models/EquipmentItem';
import { EquipmentReadiness } from '../../../src/domain/models/EquipmentReadiness';
import { OnboardingConfig } from '../../../src/domain/models/OnboardingConfig';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { WeeklyHours } from '../../../src/domain/models/WeeklyHours';
import { WeeklyHoursBounds } from '../../../src/domain/models/WeeklyHoursBounds';

export function decimal(text: string): Decimal {
  const value = Decimal.parse(text);
  if (value === null) {
    throw new Error(`The test fixture "${text}" is not a decimal.`);
  }
  return value;
}

export function weeklyHoursBounds(
  minimum = '5',
  maximum = '60',
): WeeklyHoursBounds {
  const bounds = WeeklyHoursBounds.create(decimal(minimum), decimal(maximum));
  if (bounds === null) {
    throw new Error(
      `The test fixture bounds ${minimum}..${maximum} are not valid.`,
    );
  }
  return bounds;
}

export function weeklyHours(
  text: string,
  bounds = weeklyHoursBounds(),
): WeeklyHours {
  const hours = WeeklyHours.create(decimal(text), bounds);
  if (hours === null) {
    throw new Error(`The test fixture hours "${text}" are outside its bounds.`);
  }
  return hours;
}

export function equipmentConfiguration(): EquipmentConfiguration {
  const configuration = EquipmentConfiguration.create(
    new Map<TransportMode, readonly EquipmentItem[]>([
      [
        TransportMode.Bicycle,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.PhoneMount],
      ],
      [
        TransportMode.Scooter,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.ProtectiveHelmet],
      ],
      [
        TransportMode.Car,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.VehicleDocuments],
      ],
    ]),
  );
  if (configuration === null) {
    throw new Error('The test equipment fixture is not valid.');
  }
  return configuration;
}

export function equipmentReadiness(
  transportMode: TransportMode,
): EquipmentReadiness {
  const configuration = equipmentConfiguration();
  const readiness = EquipmentReadiness.create(
    transportMode,
    new Set(configuration.itemsFor(transportMode)),
    configuration,
  );
  if (readiness === null) {
    throw new Error(
      `The test readiness fixture for ${transportMode} is not valid.`,
    );
  }
  return readiness;
}

export function capacityConfiguration(
  baseStopsPerHour: string,
  transportMultipliers: readonly [string, string, string],
  areaMultipliers: readonly [string, string, string],
): CapacityConfiguration {
  const [bicycle, scooter, car] = transportMultipliers;
  const [cityCenter, residential, mixed] = areaMultipliers;

  const configuration = CapacityConfiguration.create(
    decimal(baseStopsPerHour),
    new Map<TransportMode, Decimal>([
      [TransportMode.Bicycle, decimal(bicycle)],
      [TransportMode.Scooter, decimal(scooter)],
      [TransportMode.Car, decimal(car)],
    ]),
    new Map<ServiceArea, Decimal>([
      [ServiceArea.CityCenter, decimal(cityCenter)],
      [ServiceArea.Residential, decimal(residential)],
      [ServiceArea.Mixed, decimal(mixed)],
    ]),
  );
  if (configuration === null) {
    throw new Error('The test capacity fixture is not valid.');
  }
  return configuration;
}

export function onboardingConfig(
  capacity: CapacityConfiguration,
  bounds = weeklyHoursBounds(),
  equipment = equipmentConfiguration(),
): OnboardingConfig {
  return new OnboardingConfig(bounds, equipment, capacity);
}
