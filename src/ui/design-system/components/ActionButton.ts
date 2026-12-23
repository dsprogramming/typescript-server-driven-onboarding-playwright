import { element } from '../element';
import { fitted } from '../typeset';

export interface ActionButtonOptions {
  readonly title: string;
  readonly testId?: string;
  readonly isEnabled?: boolean;
  readonly onClick: () => void;
}

/** One line that may shrink to 75%, as the design says, and then wraps, so no word is lost. */
const TITLE_FIT = { lines: 1, minimumPercent: 75 } as const;

function actionButton(
  role: 'primary' | 'secondary',
  options: ActionButtonOptions,
): HTMLButtonElement {
  const title = element('span', { text: options.title });
  const button = element('button', {
    className: `action-button action-button--${role}`,
    ...(options.testId !== undefined && { testId: options.testId }),
    children: [fitted(title, TITLE_FIT)],
  });
  button.type = 'button';
  // Safari leaves buttons out of the Tab order unless they ask for it.
  button.tabIndex = 0;
  button.disabled = options.isEnabled === false;
  button.addEventListener('click', options.onClick);
  return button;
}

/** The one action that moves forward. */
export function primaryButton(options: ActionButtonOptions): HTMLButtonElement {
  return actionButton('primary', options);
}

/** An action beside the primary one. */
export function secondaryButton(
  options: ActionButtonOptions,
): HTMLButtonElement {
  return actionButton('secondary', options);
}
