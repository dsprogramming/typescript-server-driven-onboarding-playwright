import { describe, expect, it } from 'vitest';
import type { Decimal } from '../../../src/domain/decimal/Decimal';
import { CapacityConfiguration } from '../../../src/domain/models/CapacityConfiguration';
import { EquipmentConfiguration } from '../../../src/domain/models/EquipmentConfiguration';
import { EquipmentItem } from '../../../src/domain/models/EquipmentItem';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { decimal } from './DomainFixtures';

function equipment(
  requirements: [TransportMode, readonly EquipmentItem[]][],
): EquipmentConfiguration | null {
  return EquipmentConfiguration.create(new Map(requirements));
}

function capacity(
  baseStopsPerHour: string,
  transport: [TransportMode, Decimal][],
  area: [ServiceArea, Decimal][],
): CapacityConfiguration | null {
  return CapacityConfiguration.create(
    decimal(baseStopsPerHour),
    new Map(transport),
    new Map(area),
  );
}

describe('Product configuration', () => {
  it('rejects equipment requirements missing a transport mode', () => {
    const value = equipment([
      [
        TransportMode.Bicycle,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.PhoneMount],
      ],
      [
        TransportMode.Scooter,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.ProtectiveHelmet],
      ],
    ]);

    expect(value).toBeNull();
  });

  it('rejects a transport with no required equipment', () => {
    const value = equipment([
      [TransportMode.Bicycle, [EquipmentItem.InsulatedDeliveryBag]],
      [TransportMode.Scooter, [EquipmentItem.InsulatedDeliveryBag]],
      [TransportMode.Car, []],
    ]);

    expect(value).toBeNull();
  });

  it('rejects a repeated equipment item', () => {
    const value = equipment([
      [
        TransportMode.Bicycle,
        [EquipmentItem.InsulatedDeliveryBag, EquipmentItem.InsulatedDeliveryBag],
      ],
      [TransportMode.Scooter, [EquipmentItem.InsulatedDeliveryBag]],
      [TransportMode.Car, [EquipmentItem.InsulatedDeliveryBag]],
    ]);

    expect(value).toBeNull();
  });

  it('rejects capacity multipliers missing a transport mode', () => {
    const value = capacity(
      '2',
      [[TransportMode.Bicycle, decimal('1')]],
      [
        [ServiceArea.CityCenter, decimal('1')],
        [ServiceArea.Residential, decimal('1')],
        [ServiceArea.Mixed, decimal('1')],
      ],
    );

    expect(value).toBeNull();
  });

  it('rejects capacity multipliers missing a service area', () => {
    const value = capacity(
      '2',
      [
        [TransportMode.Bicycle, decimal('1')],
        [TransportMode.Scooter, decimal('1')],
        [TransportMode.Car, decimal('1')],
      ],
      [
        [ServiceArea.CityCenter, decimal('1')],
        [ServiceArea.Residential, decimal('1')],
      ],
    );

    expect(value).toBeNull();
  });

  it.each(['0', '-2'])(
    'rejects a non-positive base throughput %s',
    (baseStopsPerHour) => {
      const value = capacity(
        baseStopsPerHour,
        [
          [TransportMode.Bicycle, decimal('1')],
          [TransportMode.Scooter, decimal('1')],
          [TransportMode.Car, decimal('1')],
        ],
        [
          [ServiceArea.CityCenter, decimal('1')],
          [ServiceArea.Residential, decimal('1')],
          [ServiceArea.Mixed, decimal('1')],
        ],
      );

      expect(value).toBeNull();
    },
  );

  it('rejects a non-positive transport multiplier', () => {
    const value = capacity(
      '2',
      [
        [TransportMode.Bicycle, decimal('1')],
        [TransportMode.Scooter, decimal('1')],
        [TransportMode.Car, decimal('0')],
      ],
      [
        [ServiceArea.CityCenter, decimal('1')],
        [ServiceArea.Residential, decimal('1')],
        [ServiceArea.Mixed, decimal('1')],
      ],
    );

    expect(value).toBeNull();
  });

  it('rejects a non-positive area multiplier', () => {
    const value = capacity(
      '2',
      [
        [TransportMode.Bicycle, decimal('1')],
        [TransportMode.Scooter, decimal('1')],
        [TransportMode.Car, decimal('1')],
      ],
      [
        [ServiceArea.CityCenter, decimal('1')],
        [ServiceArea.Residential, decimal('-1')],
        [ServiceArea.Mixed, decimal('1')],
      ],
    );

    expect(value).toBeNull();
  });
});
