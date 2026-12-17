import type { EquipmentReadiness } from '../models/EquipmentReadiness';
import type { ServiceArea } from '../models/ServiceArea';
import type { TransportMode } from '../models/TransportMode';
import type { WeeklyHours } from '../models/WeeklyHours';
import { StepOutputKind, type StepOutput } from './StepOutput';

export class OnboardingSession {
  #transportMode: TransportMode | null = null;
  #equipmentReadiness: EquipmentReadiness | null = null;
  #serviceArea: ServiceArea | null = null;
  #weeklyHours: WeeklyHours | null = null;

  get transportMode(): TransportMode | null {
    return this.#transportMode;
  }

  get equipmentReadiness(): EquipmentReadiness | null {
    return this.#equipmentReadiness;
  }

  get serviceArea(): ServiceArea | null {
    return this.#serviceArea;
  }

  get weeklyHours(): WeeklyHours | null {
    return this.#weeklyHours;
  }

  get isEmpty(): boolean {
    return (
      this.#transportMode === null &&
      this.#equipmentReadiness === null &&
      this.#serviceArea === null &&
      this.#weeklyHours === null
    );
  }

  apply(output: StepOutput): void {
    switch (output.kind) {
      case StepOutputKind.TransportMode:
        if (this.#transportMode !== output.value) {
          this.#equipmentReadiness = null;
        }
        this.#transportMode = output.value;
        break;
      case StepOutputKind.EquipmentReadiness:
        this.#equipmentReadiness = output.value;
        break;
      case StepOutputKind.ServiceArea:
        this.#serviceArea = output.value;
        break;
      case StepOutputKind.WeeklyHours:
        this.#weeklyHours = output.value;
        break;
      case StepOutputKind.Acknowledged:
        break;
    }
  }
}
