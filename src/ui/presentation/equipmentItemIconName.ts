import type { IconName } from '../design-system/Icon';
import { EquipmentItem } from '../../domain/models/EquipmentItem';

export function equipmentItemIconName(item: EquipmentItem): IconName {
  switch (item) {
    case EquipmentItem.InsulatedDeliveryBag:
      return 'box';
    case EquipmentItem.PhoneMount:
      return 'phone';
    case EquipmentItem.ProtectiveHelmet:
      return 'helmet';
    case EquipmentItem.ReflectiveGear:
      return 'reflective';
    case EquipmentItem.VehicleDocuments:
      return 'document';
  }
}
