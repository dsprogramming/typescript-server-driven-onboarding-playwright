import { EquipmentItem } from '../../domain/models/EquipmentItem';

export function equipmentItemFromWire(
  identifier: string,
): EquipmentItem | undefined {
  switch (identifier) {
    case 'insulated_delivery_bag':
      return EquipmentItem.InsulatedDeliveryBag;
    case 'phone_mount':
      return EquipmentItem.PhoneMount;
    case 'protective_helmet':
      return EquipmentItem.ProtectiveHelmet;
    case 'reflective_gear':
      return EquipmentItem.ReflectiveGear;
    case 'vehicle_documents':
      return EquipmentItem.VehicleDocuments;
    default:
      return undefined;
  }
}
