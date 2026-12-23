import { TransportMode } from '../../domain/models/TransportMode';
import { Icon } from '../design-system/artwork/Icon';
import { SceneSubject } from '../design-system/scene/SceneSubject';

/** The design draws only the car, so the parcel carries the icon of the other two. */
export function transportModeScene(mode: TransportMode): SceneSubject {
  switch (mode) {
    case TransportMode.Bicycle:
      return SceneSubject.parcelWith([Icon.bicycle]);
    case TransportMode.Scooter:
      return SceneSubject.parcelWith([Icon.scooter]);
    case TransportMode.Car:
      return SceneSubject.car;
  }
}
