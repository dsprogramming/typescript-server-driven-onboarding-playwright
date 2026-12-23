import { Icon } from '../artwork/Icon';
import { iconElement } from '../artwork/iconElement';
import { element } from '../element';

export interface BackButtonOptions {
  readonly label: string;
  readonly onClick: () => void;
}

export interface BackButton {
  readonly element: HTMLButtonElement;
  /** Over a scene the circle takes the color of the bubbles in the sky, because in dark `card` is almost the color of the sky. */
  setOverScene(isOverScene: boolean): void;
}

export function backButton(options: BackButtonOptions): BackButton {
  const button = element('button', {
    className: 'back-button',
    attributes: { 'aria-label': options.label },
    children: [iconElement(Icon.back)],
  });
  button.type = 'button';
  button.tabIndex = 0;
  button.addEventListener('click', options.onClick);
  return {
    element: button,
    setOverScene: (isOverScene) => {
      button.toggleAttribute('data-over-scene', isOverScene);
    },
  };
}
