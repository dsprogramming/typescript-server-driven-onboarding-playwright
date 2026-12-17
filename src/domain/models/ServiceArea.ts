export const ServiceArea = {
  CityCenter: 'serviceArea.cityCenter',
  Residential: 'serviceArea.residential',
  Mixed: 'serviceArea.mixed',
} as const;

export type ServiceArea = (typeof ServiceArea)[keyof typeof ServiceArea];

export const allServiceAreas = [
  ServiceArea.CityCenter,
  ServiceArea.Residential,
  ServiceArea.Mixed,
] as const;
