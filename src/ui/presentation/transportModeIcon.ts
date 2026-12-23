import { TransportMode } from '../../domain/models/TransportMode';
import { Icon } from '../design-system/artwork/Icon';

export function transportModeIcon(mode: TransportMode): Icon {
  switch (mode) {
    case TransportMode.Bicycle:
      return Icon.bicycle;
    case TransportMode.Scooter:
      return Icon.scooter;
    case TransportMode.Car:
      return Icon.car;
  }
}
