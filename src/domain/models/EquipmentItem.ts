export const EquipmentItem = {
  InsulatedDeliveryBag: 'equipment.insulatedDeliveryBag',
  PhoneMount: 'equipment.phoneMount',
  ProtectiveHelmet: 'equipment.protectiveHelmet',
  ReflectiveGear: 'equipment.reflectiveGear',
  VehicleDocuments: 'equipment.vehicleDocuments',
} as const;

export type EquipmentItem =
  (typeof EquipmentItem)[keyof typeof EquipmentItem];

export const allEquipmentItems = [
  EquipmentItem.InsulatedDeliveryBag,
  EquipmentItem.PhoneMount,
  EquipmentItem.ProtectiveHelmet,
  EquipmentItem.ReflectiveGear,
  EquipmentItem.VehicleDocuments,
] as const;
