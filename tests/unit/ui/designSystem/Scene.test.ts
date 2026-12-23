import { describe, expect, it } from 'vitest';
import { Icon } from '../../../../src/ui/design-system/artwork/Icon';
import { Illustration } from '../../../../src/ui/design-system/artwork/Illustration';
import {
  bubbleAngle,
  SceneSubject,
} from '../../../../src/ui/design-system/scene/SceneSubject';
import {
  scene,
  sceneBehindTitle,
} from '../../../../src/ui/design-system/tokens/tokens';

describe('Scene', () => {
  it('matches the numbers in section 8 of the iOS design document', () => {
    expect(scene).toEqual({
      width: 390,
      height: 314,
      sunInset: 36,
      road: 64,
      roadMarking: 4,
      roadDash: 36,
      townAlone: 1.35,
      bubble: 64,
      bubbleIcon: 36,
      bubbleArcWidth: 118,
      bubbleArcHeight: 62,
    });
    expect(sceneBehindTitle).toEqual({
      unit: 0.5,
      road: 10,
      subject: 150,
      subjectEnd: 8,
      townOpacity: 0.45,
    });
  });

  it('stands a single bubble in the middle', () => {
    expect(bubbleAngle(0, 1)).toBe(90);
  });

  it.each([2, 3, 4, 5])('spreads %d bubbles evenly from 10 to 170 degrees', (count) => {
    const angles = Array.from({ length: count }, (_, index) =>
      bubbleAngle(index, count),
    );
    expect(angles[0]).toBe(10);
    expect(angles.at(-1)).toBe(170);
    const steps = angles.slice(1).map((angle, index) => angle - (angles[index] ?? 0));
    for (const step of steps) expect(step).toBeCloseTo(160 / (count - 1), 10);
  });

  it('has the six subjects of the design', () => {
    expect(SceneSubject.movingParcel.illustration).toBe(Illustration.sceneParcelMoving);
    expect(SceneSubject.car.illustration).toBe(Illustration.sceneCar);
    expect(SceneSubject.clock.illustration).toBe(Illustration.availability);
    expect(SceneSubject.ready.illustration).toBe(Illustration.sceneReady);
    expect(SceneSubject.town.illustration).toBeNull();
    expect(SceneSubject.parcelWith([Icon.helmet])).toEqual({
      illustration: Illustration.sceneParcel,
      bubbles: [Icon.helmet],
    });
  });
});
