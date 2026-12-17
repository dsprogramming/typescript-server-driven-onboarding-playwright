import type { ServiceArea } from '../models/ServiceArea';
import type { TransportMode } from '../models/TransportMode';
import type { OnboardingStepID } from './OnboardingStepID';

export const StepKind = {
  Welcome: 'step.welcome',
  TransportMode: 'step.transportMode',
  EquipmentReadiness: 'step.equipmentReadiness',
  ServiceArea: 'step.serviceArea',
  WeeklyHours: 'step.weeklyHours',
  CapacitySummary: 'step.capacitySummary',
} as const;

export type StepKind = (typeof StepKind)[keyof typeof StepKind];

export const allStepKinds = [
  StepKind.Welcome,
  StepKind.TransportMode,
  StepKind.EquipmentReadiness,
  StepKind.ServiceArea,
  StepKind.WeeklyHours,
  StepKind.CapacitySummary,
] as const;

export type OnboardingStepKind =
  | { readonly type: typeof StepKind.Welcome }
  | {
      readonly type: typeof StepKind.TransportMode;
      readonly options: readonly TransportMode[];
    }
  | { readonly type: typeof StepKind.EquipmentReadiness }
  | {
      readonly type: typeof StepKind.ServiceArea;
      readonly options: readonly ServiceArea[];
    }
  | { readonly type: typeof StepKind.WeeklyHours }
  | { readonly type: typeof StepKind.CapacitySummary };

export interface OnboardingStep {
  readonly id: OnboardingStepID;
  readonly kind: OnboardingStepKind;
}
