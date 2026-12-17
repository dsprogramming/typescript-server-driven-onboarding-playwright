import { describe, expect, it } from 'vitest';
import { EquipmentItem } from '../../../../src/domain/models/EquipmentItem';
import type { EquipmentReadiness } from '../../../../src/domain/models/EquipmentReadiness';
import { TransportMode } from '../../../../src/domain/models/TransportMode';
import { EquipmentReadinessViewModel } from '../../../../src/ui/viewModels/EquipmentReadinessViewModel';
import {
  equipmentConfiguration,
  equipmentReadiness,
} from '../../domain/DomainFixtures';

describe('Equipment readiness view model', () => {
  it('completes only after every requirement is confirmed', () => {
    const outputs: EquipmentReadiness[] = [];
    const model = new EquipmentReadinessViewModel(
      TransportMode.Bicycle,
      null,
      equipmentConfiguration(),
      (readiness) => {
        outputs.push(readiness);
      },
    );

    model.toggle(EquipmentItem.InsulatedDeliveryBag);
    model.continueTapped();
    expect(outputs).toHaveLength(0);
    expect(model.isComplete).toBe(false);

    model.toggle(EquipmentItem.PhoneMount);
    model.continueTapped();

    expect(outputs).toHaveLength(1);
    expect(outputs[0]?.transportMode).toBe(TransportMode.Bicycle);
    expect(outputs[0]?.confirmedItems).toEqual(
      new Set([
        EquipmentItem.InsulatedDeliveryBag,
        EquipmentItem.PhoneMount,
      ]),
    );
  });

  it('prefills a complete readiness for the same transport', () => {
    const configuration = equipmentConfiguration();
    const prefilled = equipmentReadiness(TransportMode.Bicycle);
    const outputs: EquipmentReadiness[] = [];
    const model = new EquipmentReadinessViewModel(
      TransportMode.Bicycle,
      prefilled,
      configuration,
      (readiness) => {
        outputs.push(readiness);
      },
    );

    expect(model.isComplete).toBe(true);
    expect(model.isConfirmed(EquipmentItem.InsulatedDeliveryBag)).toBe(true);

    model.continueTapped();
    expect(outputs).toHaveLength(1);
    expect(outputs[0]?.transportMode).toBe(TransportMode.Bicycle);
  });

  it('does not prefill readiness from a different transport', () => {
    const model = new EquipmentReadinessViewModel(
      TransportMode.Bicycle,
      equipmentReadiness(TransportMode.Car),
      equipmentConfiguration(),
      () => {
        // No continuation is expected until the bicycle requirements are confirmed.
      },
    );

    expect(model.isComplete).toBe(false);
    expect(model.isConfirmed(EquipmentItem.InsulatedDeliveryBag)).toBe(false);
  });
});
