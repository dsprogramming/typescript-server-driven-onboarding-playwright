import { Decimal } from '../../domain/decimal/Decimal';
import {
  StepKind,
  type OnboardingStep,
} from '../../domain/flow/OnboardingStep';
import { onboardingStepID } from '../../domain/flow/OnboardingStepID';
import { OnboardingFlowValidator } from '../../domain/flow/OnboardingFlowValidator';
import { OnboardingDefinition } from '../../domain/flow/OnboardingDefinition';
import { CapacityConfiguration } from '../../domain/models/CapacityConfiguration';
import { EquipmentItem } from '../../domain/models/EquipmentItem';
import { EquipmentConfiguration } from '../../domain/models/EquipmentConfiguration';
import { OnboardingConfig } from '../../domain/models/OnboardingConfig';
import { allServiceAreas, ServiceArea } from '../../domain/models/ServiceArea';
import { allTransportModes, TransportMode } from '../../domain/models/TransportMode';
import { WeeklyHoursBounds } from '../../domain/models/WeeklyHoursBounds';

function decimalValue(text: string): Decimal {
  const value = Decimal.parse(text);
  if (value === null) {
    throw new Error(`The built-in decimal fixture "${text}" is invalid.`);
  }
  return value;
}

const steps: OnboardingStep[] = [
  {
    id: onboardingStepID('welcome'),
    kind: { type: StepKind.Welcome },
  },
  {
    id: onboardingStepID('transport'),
    kind: { type: StepKind.TransportMode, options: allTransportModes },
  },
  {
    id: onboardingStepID('equipment'),
    kind: { type: StepKind.EquipmentReadiness },
  },
  {
    id: onboardingStepID('area'),
    kind: { type: StepKind.ServiceArea, options: allServiceAreas },
  },
  {
    id: onboardingStepID('availability'),
    kind: { type: StepKind.WeeklyHours },
  },
  {
    id: onboardingStepID('plan'),
    kind: { type: StepKind.CapacitySummary },
  },
];

const flowResult = new OnboardingFlowValidator().validate(steps);
if (!flowResult.ok) {
  throw new Error(
    `The built-in onboarding flow is invalid (${flowResult.error.kind}).`,
  );
}

const equipment = EquipmentConfiguration.create(
  new Map<TransportMode, readonly EquipmentItem[]>([
    [
      TransportMode.Bicycle,
      [
        EquipmentItem.InsulatedDeliveryBag,
        EquipmentItem.PhoneMount,
        EquipmentItem.ProtectiveHelmet,
        EquipmentItem.ReflectiveGear,
      ],
    ],
    [
      TransportMode.Scooter,
      [
        EquipmentItem.InsulatedDeliveryBag,
        EquipmentItem.PhoneMount,
        EquipmentItem.ProtectiveHelmet,
      ],
    ],
    [
      TransportMode.Car,
      [
        EquipmentItem.InsulatedDeliveryBag,
        EquipmentItem.PhoneMount,
        EquipmentItem.VehicleDocuments,
      ],
    ],
  ]),
);
if (equipment === null) {
  throw new Error('The built-in equipment configuration is invalid.');
}

const bounds = WeeklyHoursBounds.create(
  decimalValue('5'),
  decimalValue('60'),
);
if (bounds === null) {
  throw new Error('The built-in weekly-hours bounds are invalid.');
}

const capacity = CapacityConfiguration.create(
  decimalValue('2.4'),
  new Map<TransportMode, Decimal>([
    [TransportMode.Bicycle, decimalValue('0.85')],
    [TransportMode.Scooter, decimalValue('1.05')],
    [TransportMode.Car, decimalValue('1.15')],
  ]),
  new Map<ServiceArea, Decimal>([
    [ServiceArea.CityCenter, decimalValue('1.2')],
    [ServiceArea.Residential, decimalValue('0.9')],
    [ServiceArea.Mixed, decimalValue('1')],
  ]),
);
if (capacity === null) {
  throw new Error('The built-in capacity configuration is invalid.');
}

export const builtInDefinition = new OnboardingDefinition(
  flowResult.value,
  new OnboardingConfig(bounds, equipment, capacity),
);
