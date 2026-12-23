import type { Icon } from '../artwork/Icon';
import { Illustration } from '../artwork/Illustration';

/** What stands on the road in a scene. */
export interface SceneSubject {
  /** `null` leaves the town alone. */
  readonly illustration: Illustration | null;
  /** The things the parcel brings along, each in a bubble over it. */
  readonly bubbles: readonly Icon[];
}

const alone = (illustration: Illustration | null): SceneSubject => ({
  illustration,
  bubbles: [],
});

export const SceneSubject = {
  movingParcel: alone(Illustration.sceneParcelMoving),
  car: alone(Illustration.sceneCar),
  clock: alone(Illustration.availability),
  ready: alone(Illustration.sceneReady),
  town: alone(null),
  parcelWith: (bubbles: readonly Icon[]): SceneSubject => ({
    illustration: Illustration.sceneParcel,
    bubbles,
  }),
} as const;

/** The first and the last bubble stand this many degrees above the edge of the parcel. */
const ARC_EDGE = 10;

/** Where a bubble stands on the arc, in degrees from the leading side. */
export function bubbleAngle(index: number, count: number): number {
  if (count <= 1) return 90;
  return ARC_EDGE + (index * (180 - 2 * ARC_EDGE)) / (count - 1);
}
