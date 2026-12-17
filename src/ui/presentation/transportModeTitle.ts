import { TransportMode } from '../../domain/models/TransportMode';

export function transportModeTitle(mode: TransportMode): string {
  switch (mode) {
    case TransportMode.Bicycle:
      return 'Bicycle';
    case TransportMode.Scooter:
      return 'Scooter';
    case TransportMode.Car:
      return 'Car';
  }
}
