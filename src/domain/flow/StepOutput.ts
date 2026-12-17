import type { EquipmentReadiness } from '../models/EquipmentReadiness';
import type { ServiceArea } from '../models/ServiceArea';
import type { TransportMode } from '../models/TransportMode';
import type { WeeklyHours } from '../models/WeeklyHours';

export const StepOutputKind = {
  TransportMode: 'output.transportMode',
  EquipmentReadiness: 'output.equipmentReadiness',
  ServiceArea: 'output.serviceArea',
  WeeklyHours: 'output.weeklyHours',
  Acknowledged: 'output.acknowledged',
} as const;

export type StepOutput =
  | {
      readonly kind: typeof StepOutputKind.TransportMode;
      readonly value: TransportMode;
    }
  | {
      readonly kind: typeof StepOutputKind.EquipmentReadiness;
      readonly value: EquipmentReadiness;
    }
  | {
      readonly kind: typeof StepOutputKind.ServiceArea;
      readonly value: ServiceArea;
    }
  | {
      readonly kind: typeof StepOutputKind.WeeklyHours;
      readonly value: WeeklyHours;
    }
  | { readonly kind: typeof StepOutputKind.Acknowledged };
