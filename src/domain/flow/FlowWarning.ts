import type { OnboardingStepID } from './OnboardingStepID';

export interface FlowWarning {
  readonly kind: 'droppedUnknownStep';
  readonly id: OnboardingStepID;
  readonly type: string;
}
