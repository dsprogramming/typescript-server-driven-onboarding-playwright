import { describe, expect, it } from 'vitest';
import { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import { FlowMapper } from '../../../src/data/mapping/FlowMapper';
import { builtInDefinition } from '../../../src/data/repository/BuiltInDefinition';
import { OnboardingDefinitionRepository } from '../../../src/data/repository/OnboardingDefinitionRepository';
import { StepKind } from '../../../src/domain/flow/OnboardingStep';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { expectDataError, flowDTO } from './DataFixtures';
import { StaticResourceSource } from './StaticResourceSource';

const unsupportedVersion = `
  {
    "version": 2,
    "steps": [{ "id": "welcome", "type": "welcome" }]
  }
`;

describe('Flow mapping', () => {
  it('drops an unrecognized step type and reports it as a warning', () => {
    const mapped = new FlowMapper().map(
      flowDTO(`
        {
          "version": 1,
          "steps": [
            { "id": "welcome", "type": "welcome" },
            { "id": "survey", "type": "background_check" }
          ]
        }
      `),
    );

    expect(mapped.steps.map((step) => step.id)).toEqual([
      onboardingStepID('welcome'),
    ]);
    expect(mapped.warnings).toEqual([
      {
        kind: 'droppedUnknownStep',
        id: onboardingStepID('survey'),
        type: 'background_check',
      },
    ]);
  });

  it('drops a selection step whose options are all unrecognized', () => {
    const mapped = new FlowMapper().map(
      flowDTO(`
        {
          "version": 1,
          "steps": [
            {
              "id": "transport",
              "type": "transport_mode",
              "options": ["hovercraft", "tram"]
            }
          ]
        }
      `),
    );

    expect(mapped.steps).toEqual([]);
    expect(mapped.warnings).toEqual([
      {
        kind: 'droppedUnknownStep',
        id: onboardingStepID('transport'),
        type: 'transport_mode',
      },
    ]);
  });

  it('keeps the recognized options, in order and without duplicates', () => {
    const mapped = new FlowMapper().map(
      flowDTO(`
        {
          "version": 1,
          "steps": [
            {
              "id": "transport",
              "type": "transport_mode",
              "options": ["bicycle", "hovercraft", "bicycle", "car"]
            }
          ]
        }
      `),
    );

    expect(mapped.steps.map((step) => step.kind)).toEqual([
      {
        type: StepKind.TransportMode,
        options: [TransportMode.Bicycle, TransportMode.Car],
      },
    ]);
    expect(mapped.warnings).toEqual([]);
  });

  it('rejects a flow declaring an unsupported contract version', () => {
    expectDataError(
      () => new FlowMapper().map(flowDTO(unsupportedVersion)),
      'unsupportedVersion',
    );
  });

  it('replaces the whole configuration when the flow version is unsupported', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Flow]: unsupportedVersion,
      }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });
});
