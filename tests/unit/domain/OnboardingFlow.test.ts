import { describe, expect, it } from 'vitest';
import type { FlowValidationError } from '../../../src/domain/flow/FlowValidationError';
import { OnboardingFlow } from '../../../src/domain/flow/OnboardingFlow';
import { OnboardingFlowValidator } from '../../../src/domain/flow/OnboardingFlowValidator';
import {
  StepKind,
  type OnboardingStep,
  type OnboardingStepKind,
} from '../../../src/domain/flow/OnboardingStep';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import { SessionKey } from '../../../src/domain/flow/SessionKey';
import { StepOutputKind } from '../../../src/domain/flow/StepOutput';
import { allServiceAreas } from '../../../src/domain/models/ServiceArea';
import { allTransportModes, TransportMode } from '../../../src/domain/models/TransportMode';
import { equipmentReadiness } from './DomainFixtures';

function step(id: string, kind: OnboardingStepKind): OnboardingStep {
  return { id: onboardingStepID(id), kind };
}

function welcomeStep(): OnboardingStep {
  return step('welcome', { type: StepKind.Welcome });
}

function transportStep(id = 'transport'): OnboardingStep {
  return step(id, { type: StepKind.TransportMode, options: allTransportModes });
}

function equipmentStep(id = 'equipment'): OnboardingStep {
  return step(id, { type: StepKind.EquipmentReadiness });
}

function areaStep(id = 'area'): OnboardingStep {
  return step(id, { type: StepKind.ServiceArea, options: allServiceAreas });
}

function hoursStep(id = 'availability'): OnboardingStep {
  return step(id, { type: StepKind.WeeklyHours });
}

function summaryStep(id = 'plan'): OnboardingStep {
  return step(id, { type: StepKind.CapacitySummary });
}

function makeSteps(
  middle: readonly OnboardingStep[] = [
    transportStep(),
    equipmentStep(),
    areaStep(),
    hoursStep(),
  ],
  last: OnboardingStep = summaryStep(),
): readonly OnboardingStep[] {
  return [welcomeStep(), ...middle, last];
}

function validationResult(steps: readonly OnboardingStep[]) {
  return new OnboardingFlowValidator().validate(steps);
}

function expectError(
  steps: readonly OnboardingStep[],
): FlowValidationError {
  const result = validationResult(steps);
  if (result.ok) {
    throw new Error('Expected an invalid flow.');
  }
  return result.error;
}

function validFlow(): OnboardingFlow {
  const result = validationResult(makeSteps());
  if (!result.ok) {
    throw new Error(`The test flow is invalid (${result.error.kind}).`);
  }
  return new OnboardingFlow(result.value);
}

const acknowledged = { kind: StepOutputKind.Acknowledged } as const;

describe('Onboarding flow', () => {
  it('accepts the configured middle steps in a different order', () => {
    const steps = makeSteps([
      hoursStep(),
      transportStep(),
      equipmentStep(),
      areaStep(),
    ]);

    const result = validationResult(steps);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.steps).toEqual(steps);
    }
  });

  it('rejects equipment readiness before transport selection', () => {
    const error = expectError(
      makeSteps([
        equipmentStep(),
        transportStep(),
        areaStep(),
        hoursStep(),
      ]),
    );

    expect(error).toEqual({
      kind: 'unsatisfiedRequirement',
      stepID: onboardingStepID('equipment'),
      missing: new Set([SessionKey.TransportMode]),
    });
  });

  it('rejects a summary before all planning answers exist', () => {
    const error = expectError(
      makeSteps(
        [summaryStep(), equipmentStep(), areaStep(), hoursStep()],
        transportStep(),
      ),
    );

    expect(error).toEqual({ kind: 'summaryMustBeLast' });
  });

  it('rejects an empty flow', () => {
    expect(expectError([])).toEqual({ kind: 'emptyFlow' });
  });

  it('rejects a flow missing a supported step kind', () => {
    const error = expectError(
      makeSteps([transportStep(), equipmentStep(), areaStep()]),
    );

    expect(error).toEqual({
      kind: 'unexpectedStepCount',
      expected: 6,
      actual: 5,
    });
  });

  it('rejects a repeated step ID', () => {
    const error = expectError(
      makeSteps([
        transportStep(),
        equipmentStep(),
        step('equipment', {
          type: StepKind.ServiceArea,
          options: allServiceAreas,
        }),
        hoursStep(),
      ]),
    );

    expect(error).toEqual({
      kind: 'duplicateStepID',
      stepID: onboardingStepID('equipment'),
    });
  });

  it('rejects a repeated step kind', () => {
    const error = expectError(
      makeSteps([
        transportStep(),
        equipmentStep(),
        areaStep(),
        areaStep('second-area'),
      ]),
    );

    expect(error).toEqual({
      kind: 'duplicateStepKind',
      stepID: onboardingStepID('second-area'),
    });
  });

  it('rejects a flow that does not open with welcome', () => {
    const error = expectError([
      transportStep(),
      welcomeStep(),
      equipmentStep(),
      areaStep(),
      hoursStep(),
      summaryStep(),
    ]);

    expect(error).toEqual({ kind: 'welcomeMustBeFirst' });
  });

  it('clears incompatible equipment readiness when transport changes', () => {
    const flow = validFlow();
    flow.advanceWith(acknowledged);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Bicycle,
    });
    flow.advanceWith({
      kind: StepOutputKind.EquipmentReadiness,
      value: equipmentReadiness(TransportMode.Bicycle),
    });

    flow.moveTo(1);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });

    expect(flow.session.transportMode).toBe(TransportMode.Car);
    expect(flow.session.equipmentReadiness).toBeNull();
    expect(flow.cursor).toBe(2);
  });

  it('restarts at the first step and discards every answer', () => {
    const flow = validFlow();
    flow.advanceWith(acknowledged);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Scooter,
    });

    flow.restart();

    expect(flow.cursor).toBe(0);
    expect(flow.currentStep.id).toBe(onboardingStepID('welcome'));
    expect(flow.session.isEmpty).toBe(true);
  });

  it('rewinds while keeping every answer for review', () => {
    const flow = validFlow();
    flow.advanceWith(acknowledged);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Scooter,
    });

    flow.moveTo(0);

    expect(flow.cursor).toBe(0);
    expect(flow.session.transportMode).toBe(TransportMode.Scooter);
  });

  it('moves forward to an already-visited step without losing answers', () => {
    const flow = validFlow();
    flow.advanceWith(acknowledged);
    flow.advanceWith({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Bicycle,
    });
    flow.advanceWith({
      kind: StepOutputKind.EquipmentReadiness,
      value: equipmentReadiness(TransportMode.Bicycle),
    });

    flow.moveTo(1);
    flow.moveTo(2);

    expect(flow.cursor).toBe(2);
    expect(flow.currentStep.id).toBe(onboardingStepID('equipment'));
    expect(flow.session.transportMode).toBe(TransportMode.Bicycle);
    expect(flow.session.equipmentReadiness).not.toBeNull();
  });

  it('clamps a history index to the flow', () => {
    const flow = validFlow();

    flow.moveTo(-10);
    expect(flow.cursor).toBe(0);

    flow.moveTo(100);
    expect(flow.cursor).toBe(flow.steps.length - 1);
  });
});
