import type { FlowDTO } from '../dto/FlowDTO';
import type { StepDTO } from '../dto/StepDTO';
import { assertSupportedVersion } from '../Contract';
import type { FlowWarning } from '../../domain/flow/FlowWarning';
import {
  StepKind,
  type OnboardingStep,
  type OnboardingStepKind,
} from '../../domain/flow/OnboardingStep';
import { onboardingStepID } from '../../domain/flow/OnboardingStepID';
import type { ServiceArea } from '../../domain/models/ServiceArea';
import type { TransportMode } from '../../domain/models/TransportMode';
import { serviceAreaFromWire } from './serviceAreaFromWire';
import { transportModeFromWire } from './transportModeFromWire';

export interface FlowMapping {
  readonly steps: readonly OnboardingStep[];
  readonly warnings: readonly FlowWarning[];
}

export class FlowMapper {
  map(dto: FlowDTO): FlowMapping {
    assertSupportedVersion(dto.version);

    const steps: OnboardingStep[] = [];
    const warnings: FlowWarning[] = [];
    for (const value of dto.steps) {
      const id = onboardingStepID(value.id);
      const kind = kindFor(value);
      if (kind === undefined) {
        warnings.push({
          kind: 'droppedUnknownStep',
          id,
          type: value.type,
        });
        continue;
      }
      steps.push({ id, kind });
    }
    return { steps, warnings };
  }
}

function kindFor(dto: StepDTO): OnboardingStepKind | undefined {
  switch (dto.type) {
    case 'welcome':
      return { type: StepKind.Welcome };
    case 'equipment_readiness':
      return { type: StepKind.EquipmentReadiness };
    case 'weekly_hours':
      return { type: StepKind.WeeklyHours };
    case 'capacity_summary':
      return { type: StepKind.CapacitySummary };
    case 'transport_mode': {
      const options = uniqueValues(
        (dto.options ?? [])
          .map((option) => transportModeFromWire(option))
          .filter((option): option is TransportMode => option !== undefined),
      );
      return options.length === 0
        ? undefined
        : { type: StepKind.TransportMode, options };
    }
    case 'service_area': {
      const options = uniqueValues(
        (dto.options ?? [])
          .map((option) => serviceAreaFromWire(option))
          .filter((option): option is ServiceArea => option !== undefined),
      );
      return options.length === 0
        ? undefined
        : { type: StepKind.ServiceArea, options };
    }
    default:
      return undefined;
  }
}

function uniqueValues<Value>(values: readonly Value[]): Value[] {
  const seen = new Set<Value>();
  return values.filter((value) => {
    if (seen.has(value)) {
      return false;
    }
    seen.add(value);
    return true;
  });
}
