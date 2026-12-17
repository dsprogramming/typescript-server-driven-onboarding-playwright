import { describe, expect, it } from 'vitest';
import { EquipmentItem } from '../../../src/domain/models/EquipmentItem';
import { EquipmentReadiness } from '../../../src/domain/models/EquipmentReadiness';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { equipmentConfiguration } from './DomainFixtures';

const bicycleItems = [
  EquipmentItem.InsulatedDeliveryBag,
  EquipmentItem.PhoneMount,
] as const;

describe('Equipment readiness', () => {
  it('is created only when every configured item for the transport is confirmed', () => {
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      new Set(bicycleItems),
      equipmentConfiguration(),
    );

    expect(readiness).not.toBeNull();
    expect(readiness?.transportMode).toBe(TransportMode.Bicycle);
    expect(readiness?.confirmedCount).toBe(2);
    expect(readiness?.isConfirmed(EquipmentItem.PhoneMount)).toBe(true);
  });

  it('rejects a missing item', () => {
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      new Set([EquipmentItem.InsulatedDeliveryBag]),
      equipmentConfiguration(),
    );

    expect(readiness).toBeNull();
  });

  it('rejects an item that another transport requires but this one does not', () => {
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      new Set([...bicycleItems, EquipmentItem.ProtectiveHelmet]),
      equipmentConfiguration(),
    );

    expect(readiness).toBeNull();
  });

  it('returns a copy of the confirmed set', () => {
    const confirmed = new Set(bicycleItems);
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      confirmed,
      equipmentConfiguration(),
    );
    if (readiness === null) {
      throw new Error('The readiness fixture should be valid.');
    }

    expect(new Set(readiness.confirmedItems)).toEqual(confirmed);
  });
});
