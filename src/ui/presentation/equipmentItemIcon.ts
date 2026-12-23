import { EquipmentItem } from '../../domain/models/EquipmentItem';
import { Icon } from '../design-system/artwork/Icon';

export function equipmentItemIcon(item: EquipmentItem): Icon {
  switch (item) {
    case EquipmentItem.InsulatedDeliveryBag:
      return Icon.bag;
    case EquipmentItem.PhoneMount:
      return Icon.phone;
    case EquipmentItem.ProtectiveHelmet:
      return Icon.helmet;
    case EquipmentItem.ReflectiveGear:
      return Icon.vest;
    case EquipmentItem.VehicleDocuments:
      return Icon.document;
  }
}
