export const SessionKey = {
  TransportMode: 'session.transportMode',
  EquipmentReadiness: 'session.equipmentReadiness',
  ServiceArea: 'session.serviceArea',
  WeeklyHours: 'session.weeklyHours',
} as const;

export type SessionKey = (typeof SessionKey)[keyof typeof SessionKey];

export const allSessionKeys = [
  SessionKey.TransportMode,
  SessionKey.EquipmentReadiness,
  SessionKey.ServiceArea,
  SessionKey.WeeklyHours,
] as const;
