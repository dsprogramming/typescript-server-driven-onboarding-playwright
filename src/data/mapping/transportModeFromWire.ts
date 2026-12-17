import { TransportMode } from '../../domain/models/TransportMode';

export function transportModeFromWire(
  identifier: string,
): TransportMode | undefined {
  switch (identifier) {
    case 'bicycle':
      return TransportMode.Bicycle;
    case 'scooter':
      return TransportMode.Scooter;
    case 'car':
      return TransportMode.Car;
    default:
      return undefined;
  }
}
