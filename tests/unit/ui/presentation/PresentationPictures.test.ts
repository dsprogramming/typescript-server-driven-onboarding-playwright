import { describe, expect, it } from 'vitest';
import { EquipmentItem } from '../../../../src/domain/models/EquipmentItem';
import { TransportMode } from '../../../../src/domain/models/TransportMode';
import { Icon } from '../../../../src/ui/design-system/artwork/Icon';
import { SceneSubject } from '../../../../src/ui/design-system/scene/SceneSubject';
import { equipmentItemIcon } from '../../../../src/ui/presentation/equipmentItemIcon';
import { transportModeScene } from '../../../../src/ui/presentation/transportModeScene';

describe('Presentation pictures', () => {
  it.each([
    [EquipmentItem.InsulatedDeliveryBag, Icon.bag],
    [EquipmentItem.PhoneMount, Icon.phone],
    [EquipmentItem.ProtectiveHelmet, Icon.helmet],
    [EquipmentItem.ReflectiveGear, Icon.vest],
    [EquipmentItem.VehicleDocuments, Icon.document],
  ])('the item %s has the icon %s', (item, icon) => {
    expect(equipmentItemIcon(item)).toBe(icon);
  });

  it('only the car has a drawing of its own', () => {
    expect(transportModeScene(TransportMode.Car)).toEqual(SceneSubject.car);
    expect(transportModeScene(TransportMode.Bicycle)).toEqual(SceneSubject.parcelWith([Icon.bicycle]));
    expect(transportModeScene(TransportMode.Scooter)).toEqual(SceneSubject.parcelWith([Icon.scooter]));
  });
});
