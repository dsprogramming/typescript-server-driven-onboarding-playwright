import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { OnboardingResource } from '../../../src/data/loading/OnboardingResource';
import { ConfigMapper } from '../../../src/data/mapping/ConfigMapper';
import { mappedToDomainKeys } from '../../../src/data/mapping/mappedToDomainKeys';
import { transportModeFromWire } from '../../../src/data/mapping/transportModeFromWire';
import { builtInDefinition } from '../../../src/data/repository/BuiltInDefinition';
import { OnboardingDefinitionRepository } from '../../../src/data/repository/OnboardingDefinitionRepository';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import {
  configDTO,
  decimal,
  expectDataError,
} from './DataFixtures';
import { StaticResourceSource } from './StaticResourceSource';

const configMissingCarEquipment = `
  {
    "version": 1,
    "weeklyHours": { "minimum": 5, "maximum": 60 },
    "equipmentRequirements": {
      "bicycle": ["insulated_delivery_bag", "protective_helmet"],
      "scooter": ["insulated_delivery_bag", "protective_helmet"]
    },
    "capacity": {
      "baseStopsPerHour": 2.4,
      "transportMultipliers": { "bicycle": 0.85, "scooter": 1.05, "car": 1.15 },
      "areaMultipliers": { "city_center": 1.2, "residential": 0.9, "mixed": 1.0 }
    }
  }
`;

const configWithMisspelledHelmet = `
  {
    "version": 1,
    "weeklyHours": { "minimum": 5, "maximum": 60 },
    "equipmentRequirements": {
      "bicycle": ["insulated_delivery_bag", "protectiv_helmet"],
      "scooter": ["insulated_delivery_bag", "protective_helmet"],
      "car": ["insulated_delivery_bag", "vehicle_documents"]
    },
    "capacity": {
      "baseStopsPerHour": 2.4,
      "transportMultipliers": { "bicycle": 0.85, "scooter": 1.05, "car": 1.15 },
      "areaMultipliers": { "city_center": 1.2, "residential": 0.9, "mixed": 1.0 }
    }
  }
`;

describe('Wire identifier mapping', () => {
  it('rejects two wire identifiers that collapse onto one domain key', () => {
    const error = expectDataError(
      () =>
        mappedToDomainKeys(
          { bicycle: decimal('0.85'), bike: decimal('1.15') },
          () => TransportMode.Bicycle,
          (value) => value,
        ),
      'ambiguousIdentifier',
    );

    expect(error.detail).toBe('bike');
  });

  it('drops an unrecognized map key so completeness stays a domain decision', () => {
    const mapped = mappedToDomainKeys(
      { bicycle: decimal('0.85'), hovercraft: decimal('3') },
      transportModeFromWire,
      (value) => value,
    );

    expect(mapped.size).toBe(1);
    expect(mapped.get(TransportMode.Bicycle)?.toString()).toBe('0.85');
  });

  it('falls back when equipment requirements are incomplete', async () => {
    expectDataError(
      () => new ConfigMapper().map(configDTO(configMissingCarEquipment)),
      'invalidEquipmentRequirements',
    );

    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Config]: configMissingCarEquipment,
      }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });

  it('rejects a misspelled equipment identifier instead of shortening the list', () => {
    const error = expectDataError(
      () => new ConfigMapper().map(configDTO(configWithMisspelledHelmet)),
      'unknownEquipmentItem',
    );

    expect(error.detail).toBe('protectiv_helmet');
  });

  it('falls back for a misspelled equipment identifier', async () => {
    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Config]: configWithMisspelledHelmet,
      }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });

  it('rejects and falls back for an unsupported configuration version', async () => {
    const unsupportedConfig = readFileSync(
      resolve(process.cwd(), 'public', 'config.json'),
      'utf8',
    ).replace('"version": 1', '"version": 2');

    expectDataError(
      () => new ConfigMapper().map(configDTO(unsupportedConfig)),
      'unsupportedVersion',
    );

    const repository = new OnboardingDefinitionRepository(
      new StaticResourceSource({
        [OnboardingResource.Config]: unsupportedConfig,
      }),
    );

    expect(await repository.definition()).toBe(builtInDefinition);
  });
});
