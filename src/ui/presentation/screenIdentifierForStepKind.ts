import type { OnboardingStepKind } from '../../domain/flow/OnboardingStep';
import { StepKind } from '../../domain/flow/OnboardingStep';
import { AccessibilityID } from '../accessibility/AccessibilityID';

export function screenIdentifierForStepKind(
  kind: OnboardingStepKind,
): string {
  switch (kind.type) {
    case StepKind.Welcome:
      return AccessibilityID.screen.welcome;
    case StepKind.TransportMode:
      return AccessibilityID.screen.transportMode;
    case StepKind.EquipmentReadiness:
      return AccessibilityID.screen.equipmentReadiness;
    case StepKind.ServiceArea:
      return AccessibilityID.screen.serviceArea;
    case StepKind.WeeklyHours:
      return AccessibilityID.screen.weeklyHours;
    case StepKind.CapacitySummary:
      return AccessibilityID.screen.capacitySummary;
  }
}
