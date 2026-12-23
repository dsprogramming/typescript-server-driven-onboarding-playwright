import { TransportMode } from '../../domain/models/TransportMode';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { transportModeIcon } from './transportModeIcon';

/** The design draws only the car, so the parcel carries the icon of the other two, and nothing before a choice. */
export function transportModeScene(mode: TransportMode | null): SceneSubject {
  switch (mode) {
    case null:
      return SceneSubject.parcelWith([]);
    case TransportMode.Bicycle:
    case TransportMode.Scooter:
      return SceneSubject.parcelWith([transportModeIcon(mode)]);
    case TransportMode.Car:
      return SceneSubject.car;
  }
}
