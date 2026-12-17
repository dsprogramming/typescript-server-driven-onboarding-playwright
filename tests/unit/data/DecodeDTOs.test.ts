import { describe, expect, it } from 'vitest';
import { decodeConfigDTO } from '../../../src/data/dto/decodeConfigDTO';
import { decodeFlowDTO } from '../../../src/data/dto/decodeFlowDTO';
import { DataValidationError } from '../../../src/data/DataValidationError';
import { parseJson } from '../../../src/data/json/parseJson';
import { Decimal } from '../../../src/domain/decimal/Decimal';

describe('Flow DTO decoding', () => {
  it('reads the flow version and the step shape, ignoring unknown fields', () => {
    const flow = decodeFlowDTO(
      parseJson(`
        {
          "version": 1,
          "ignored": "yes",
          "steps": [
            { "id": "welcome", "type": "welcome" },
            {
              "id": "transport",
              "type": "transport_mode",
              "options": ["bicycle", "scooter"]
            },
            { "id": "area", "type": "service_area", "options": null }
          ]
        }
      `),
    );

    expect(flow.version.toString()).toBe('1');
    expect(flow.steps.map((step) => step.id)).toEqual([
      'welcome',
      'transport',
      'area',
    ]);
    expect(flow.steps[0]?.options).toBeNull();
    expect(flow.steps[1]?.options).toEqual(['bicycle', 'scooter']);
    expect(flow.steps[2]?.options).toBeNull();
  });

  it.each([
    '{"version":1}',
    '{"version":"1","steps":[]}',
    '{"version":1,"steps":[{"id":"x"}]}',
    '{"version":1,"steps":[{"id":"x","type":"t","options":"bicycle"}]}',
    '{"version":1,"steps":[{"id":"x","type":"t","options":[1]}]}',
  ])('rejects the malformed flow %s', (text) => {
    expect(() => decodeFlowDTO(parseJson(text))).toThrow(
      DataValidationError,
    );
  });
});

describe('Configuration DTO decoding', () => {
  it('reads the nested configuration with exact decimal coefficients', () => {
    const config = decodeConfigDTO(
      parseJson(`
        {
          "version": 1,
          "weeklyHours": { "minimum": 5, "maximum": 60 },
          "equipmentRequirements": {
            "bicycle": ["insulated_delivery_bag", "phone_mount"]
          },
          "capacity": {
            "baseStopsPerHour": 2.4,
            "transportMultipliers": { "bicycle": 0.85 },
            "areaMultipliers": { "city_center": 1.2 }
          }
        }
      `),
    );

    expect(config.version.toString()).toBe('1');
    expect(config.weeklyHours.minimum.toString()).toBe('5');
    expect(config.weeklyHours.maximum.toString()).toBe('60');
    expect(config.equipmentRequirements.bicycle).toEqual([
      'insulated_delivery_bag',
      'phone_mount',
    ]);
    expect(config.capacity.baseStopsPerHour).toBeInstanceOf(Decimal);
    expect(config.capacity.baseStopsPerHour.toString()).toBe('2.4');
    expect(config.capacity.transportMultipliers.bicycle?.toString()).toBe(
      '0.85',
    );
    expect(config.capacity.areaMultipliers.city_center?.toString()).toBe(
      '1.2',
    );
  });

  it.each([
    '{"version":1}',
    '{"version":1,"weeklyHours":{},"equipmentRequirements":{},"capacity":{}}',
    '{"version":1,"weeklyHours":{"minimum":"5","maximum":60},"equipmentRequirements":{},"capacity":{"baseStopsPerHour":2,"transportMultipliers":{},"areaMultipliers":{}}}',
    '{"version":1,"weeklyHours":{"minimum":5,"maximum":60},"equipmentRequirements":{"bicycle":"bag"},"capacity":{"baseStopsPerHour":2,"transportMultipliers":{},"areaMultipliers":{}}}',
  ])('rejects the malformed configuration %s', (text) => {
    expect(() => decodeConfigDTO(parseJson(text))).toThrow(
      DataValidationError,
    );
  });
});
