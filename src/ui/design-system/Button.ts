export interface ButtonOptions {
  readonly title: string;
  readonly testId: string;
  readonly isEnabled?: boolean;
  readonly onClick: () => void;
}

function createButton(
  variant: 'primary' | 'secondary',
  options: ButtonOptions,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.tabIndex = 0;
  button.className = `button button--${variant}`;
  button.textContent = options.title;
  button.disabled = options.isEnabled === false;
  button.setAttribute('data-testid', options.testId);
  button.addEventListener('click', options.onClick);
  return button;
}

export function primaryButton(options: ButtonOptions): HTMLButtonElement {
  return createButton('primary', options);
}

export function secondaryButton(options: ButtonOptions): HTMLButtonElement {
  return createButton('secondary', options);
}
