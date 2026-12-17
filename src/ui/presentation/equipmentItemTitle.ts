import { EquipmentItem } from '../../domain/models/EquipmentItem';

export function equipmentItemTitle(item: EquipmentItem): string {
  switch (item) {
    case EquipmentItem.InsulatedDeliveryBag:
      return 'Insulated delivery bag';
    case EquipmentItem.PhoneMount:
      return 'Secure phone mount';
    case EquipmentItem.ProtectiveHelmet:
      return 'Protective helmet';
    case EquipmentItem.ReflectiveGear:
      return 'Reflective gear';
    case EquipmentItem.VehicleDocuments:
      return 'Vehicle documents';
  }
}
