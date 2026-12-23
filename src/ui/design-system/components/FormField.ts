import type { Icon } from '../artwork/Icon';
import { element } from '../element';
import { iconCircle } from './IconCircle';

export interface FormFieldOptions {
  readonly id: string;
  readonly title: string;
  readonly icon: Icon;
  readonly placeholder: string;
  readonly initialValue: string;
  readonly inputMode: 'text' | 'decimal';
  readonly onInput: (value: string) => void;
}

export interface FormField {
  readonly element: HTMLElement;
  readonly input: HTMLInputElement;
  setError(message: string | null): void;
}

/** A labelled input on the surface of a selection card. The input fills the card, so a click anywhere on it starts typing. */
export function formField(options: FormFieldOptions): FormField {
  const errorId = `${options.id}-error`;

  const label = element('label', {
    className: 'form-field__label',
    text: options.title,
  });
  label.htmlFor = options.id;

  const input = element('input', {
    className: 'form-field__input',
    attributes: { 'aria-describedby': errorId },
  });
  input.id = options.id;
  input.type = 'text';
  input.tabIndex = 0;
  input.inputMode = options.inputMode;
  input.autocomplete = 'off';
  input.placeholder = options.placeholder;
  input.value = options.initialValue;
  input.addEventListener('input', () => {
    options.onInput(input.value);
  });

  const error = element('p', {
    className: 'form-field__error',
    attributes: { role: 'alert' },
  });
  error.id = errorId;
  error.hidden = true;

  return {
    element: element('div', {
      className: 'form-field',
      children: [
        label,
        element('div', {
          className: 'form-field__surface',
          children: [input, iconCircle(options.icon, 'large')],
        }),
        error,
      ],
    }),
    input,
    setError: (message) => {
      error.hidden = message === null;
      error.textContent = message ?? '';
      if (message === null) {
        input.removeAttribute('aria-invalid');
      } else {
        input.setAttribute('aria-invalid', 'true');
      }
    },
  };
}
