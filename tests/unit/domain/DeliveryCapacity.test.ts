import { describe, expect, it } from 'vitest';
import { CapacityInput } from '../../../src/domain/models/CapacityInput';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { CalculateDeliveryCapacityUseCase } from '../../../src/domain/useCases/CalculateDeliveryCapacityUseCase';
import {
  capacityConfiguration,
  onboardingConfig,
  weeklyHours,
  weeklyHoursBounds,
} from './DomainFixtures';

function estimate(
  hours: string,
  baseStopsPerHour: string,
  transportMultipliers: readonly [string, string, string],
  areaMultipliers: readonly [string, string, string],
  bounds = weeklyHoursBounds(),
): bigint {
  const config = onboardingConfig(
    capacityConfiguration(baseStopsPerHour, transportMultipliers, areaMultipliers),
    bounds,
  );
  const input = new CapacityInput(
    TransportMode.Car,
    ServiceArea.CityCenter,
    weeklyHours(hours, bounds),
  );
  return new CalculateDeliveryCapacityUseCase().calculate(input, config)
    .estimatedStops;
}

describe('Delivery capacity', () => {
  it('combines weekly availability with transport and area profiles', () => {
    expect(
      estimate('20', '2.5', ['1', '1', '1.2'], ['1.1', '1', '1']),
    ).toBe(66n);
  });

  it.each([
    ['20', '2.4', ['1', '1', '1.2'], ['0.85', '1', '1'], 48n],
    ['10', '2.5', ['1', '1', '0.85'], ['1', '1', '1'], 21n],
    ['10', '2.35', ['1', '1', '2'], ['1', '1', '1'], 47n],
  ] as const)(
    'truncates %s hours at a %s base exactly once',
    (hours, base, transport, area, expected) => {
      expect(estimate(hours, base, transport, area)).toBe(expected);
    },
  );

  it('avoids the binary floating-point trap that would floor 100 times 0.29 to 28', () => {
    // 100 * 0.29 is 28.999999999999996 in binary floating point, so Math.floor reports 28.
    expect(Math.floor(100 * 0.29)).toBe(28);

    expect(
      estimate(
        '100',
        '0.29',
        ['1', '1', '1'],
        ['1', '1', '1'],
        weeklyHoursBounds('5', '120'),
      ),
    ).toBe(29n);
  });
});
