import { ServiceArea } from '../../domain/models/ServiceArea';

export function serviceAreaFromWire(
  identifier: string,
): ServiceArea | undefined {
  switch (identifier) {
    case 'city_center':
      return ServiceArea.CityCenter;
    case 'residential':
      return ServiceArea.Residential;
    case 'mixed':
      return ServiceArea.Mixed;
    default:
      return undefined;
  }
}
