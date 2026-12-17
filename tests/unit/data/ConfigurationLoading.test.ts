import { describe, expect, it } from 'vitest';
import { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import type { OnboardingResourceLoading } from '../../../src/data/loading/OnboardingResourceLoading';
import { builtInDefinition } from '../../../src/data/repository/BuiltInDefinition';
import { OnboardingDefinitionRepository } from '../../../src/data/repository/OnboardingDefinitionRepository';
import { StepKind } from '../../../src/domain/flow/OnboardingStep';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import { LoadOnboardingUseCase } from '../../../src/domain/useCases/LoadOnboardingUseCase';
import { EquipmentItem } from '../../../src/domain/models/EquipmentItem';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { StaticResourceSource } from './StaticResourceSource';

const unsupportedFlow = `
  {
    "version": 2,
    "steps": [{ "id": "welcome", "type": "welcome" }]
  }
`;

const narrowConfig = `
  {
    "version": 1,
    "weeklyHours": { "minimum": 5, "maximum": 10 },
    "equipmentRequirements": {
      "bicycle": ["insulated_delivery_bag"],
      "scooter": ["insulated_delivery_bag"],
      "car": ["insulated_delivery_bag"]
    },
    "capacity": {
      "baseStopsPerHour": 2,
      "transportMultipliers": { "bicycle": 1, "scooter": 1, "car": 1 },
      "areaMultipliers": { "city_center": 1, "residential": 1, "mixed": 1 }
    }
  }
`;

describe('Configuration loading', () => {
  it('loads the deployed flow and configuration as one definition', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource(),
    );

    const definition = await repository.definition();

    expect(definition.flow.steps).toHaveLength(6);
    expect(definition.flow.steps[0]?.kind.type).toBe(StepKind.Welcome);
    expect(definition.flow.steps.at(-1)?.kind.type).toBe(
      StepKind.CapacitySummary,
    );
    expect(definition.flow.warnings).toEqual([]);
    expect(
      definition.config.equipment.itemsFor(TransportMode.Bicycle),
    ).toContain(EquipmentItem.ProtectiveHelmet);
    expect(definition.config.weeklyHoursBounds.maximum.toString()).toBe('60');
  });

  it('falls back atomically when a section cannot be read as JSON', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({ flow: 'not json', config: 'not json' }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });

  it('falls back atomically when either resource fails to load', async () => {
    const source: OnboardingResourceLoading = {
      load: () => Promise.reject(new Error('offline')),
    };
    const repository = new OnboardingDefinitionRepository(source);

    expect(await repository.definition()).toBe(builtInDefinition);
  });

  it('discards a valid configuration section when the flow version is unsupported', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Flow]: unsupportedFlow,
        [OnboardingResource.Config]: narrowConfig,
      }),
    );

    const definition = await repository.definition();

    expect(definition).toBe(builtInDefinition);
    expect(definition.config.weeklyHoursBounds.maximum.toString()).toBe('60');
  });

  it('falls back when mapped steps break the flow contract', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Flow]: `
          {
            "version": 1,
            "steps": [{ "id": "welcome", "type": "welcome" }]
          }
        `,
      }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });

  it('keeps the compiled fallback in step with the iOS baseline', () => {
    expect(builtInDefinition.flow.steps.map((step) => step.id)).toEqual([
      onboardingStepID('welcome'),
      onboardingStepID('transport'),
      onboardingStepID('equipment'),
      onboardingStepID('area'),
      onboardingStepID('availability'),
      onboardingStepID('plan'),
    ]);
    expect(
      builtInDefinition.config.equipment.itemsFor(TransportMode.Bicycle),
    ).toHaveLength(4);
    expect(builtInDefinition.config.capacity.baseStopsPerHour.toString()).toBe(
      '2.4',
    );
  });

  it('loads through the domain use case seam', async () => {
    const provider = {
      definition: () => Promise.resolve(builtInDefinition),
    };

    await expect(new LoadOnboardingUseCase(provider).load()).resolves.toBe(
      builtInDefinition,
    );
  });
});
