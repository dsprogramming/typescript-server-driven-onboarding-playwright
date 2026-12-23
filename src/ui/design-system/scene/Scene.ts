import type { Icon } from '../artwork/Icon';
import { iconElement } from '../artwork/iconElement';
import { Illustration } from '../artwork/Illustration';
import { decoration } from '../element';
import { bubbleAngle, type SceneSubject } from './SceneSubject';

/** `whole` fills any area; `behindTitle` is low, has a fixed size, and keeps its subject beside the words. */
export type ScenePlace = 'whole' | 'behindTitle';

export interface SceneOptions {
  readonly subject: SceneSubject;
  readonly place: ScenePlace;
  /** Off where a title is drawn over the sky. A scene behind a title never shows it. */
  readonly showsSun?: boolean;
}

export interface Scene {
  readonly element: HTMLElement;
  setSubject(subject: SceneSubject): void;
  setPlace(place: ScenePlace, options: { readonly showsSun: boolean }): void;
}

function bubble(icon: Icon, index: number, count: number): HTMLSpanElement {
  const created = decoration('scene__bubble', [iconElement(icon)]);
  created.style.setProperty(
    '--bubble-angle',
    `${String(bubbleAngle(index, count))}deg`,
  );
  return created;
}

function subjectParts({ illustration, bubbles }: SceneSubject): HTMLElement[] {
  if (illustration === null) return [];
  // The bubbles come first, so the parcel stands in front of them.
  const standing = decoration('scene__subject', [
    ...bubbles.map((icon, index) => bubble(icon, index, bubbles.length)),
    decoration(`illustration ${illustration.className}`),
  ]);
  standing.style.setProperty('--subject-width', String(illustration.width));
  standing.style.setProperty('--subject-height', String(illustration.height));
  return [standing];
}

/**
 * A picture that fills its area: sky, town, and road stretch to its size, and the subject stays whole.
 *
 * CSS alone places every part, so a scene follows its area without a script.
 */
export function scene(options: SceneOptions): Scene {
  const sun = decoration(
    `scene__sun illustration ${Illustration.sceneSky.className}`,
  );
  const town = decoration(
    `scene__town illustration ${Illustration.sceneSkyline.className}`,
  );
  const stage = decoration('scene__stage');
  const element = decoration('scene', [town, stage, decoration('scene__road')]);

  const setSubject = (subject: SceneSubject): void => {
    town.toggleAttribute('data-alone', subject.illustration === null);
    stage.replaceChildren(...subjectParts(subject));
  };
  const setPlace: Scene['setPlace'] = (place, { showsSun }) => {
    element.classList.toggle('scene--whole', place === 'whole');
    element.classList.toggle('scene--behindTitle', place === 'behindTitle');
    if (place === 'whole' && showsSun) element.prepend(sun);
    else sun.remove();
  };
  setSubject(options.subject);
  setPlace(options.place, { showsSun: options.showsSun === true });
  return { element, setSubject, setPlace };
}
