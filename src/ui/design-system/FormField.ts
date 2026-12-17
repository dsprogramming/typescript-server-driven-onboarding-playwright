export type FormFieldInputMode = 'text' | 'decimal';

export interface FormFieldOptions {
  readonly id: string;
  readonly title: string;
  readonly placeholder: string;
  readonly initialValue: string;
  readonly inputMode: FormFieldInputMode;
  readonly onInput: (value: string) => void;
}

export interface FormField {
  readonly element: HTMLElement;
  readonly input: HTMLInputElement;
  setError(message: string | null): void;
}

export function formField(options: FormFieldOptions): FormField {
  const element = document.createElement('div');
  element.className = 'form-field';

  const label = document.createElement('label');
  label.className = 'form-field__label';
  label.htmlFor = options.id;
  label.textContent = options.title;

  const input = document.createElement('input');
  input.id = options.id;
  input.className = 'form-field__input';
  input.type = 'text';
  input.tabIndex = 0;
  input.inputMode = options.inputMode;
  input.autocomplete = 'off';
  input.placeholder = options.placeholder;
  input.value = options.initialValue;
  input.setAttribute('aria-describedby', `${options.id}-error`);

  const error = document.createElement('p');
  error.id = `${options.id}-error`;
  error.className = 'form-field__error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  input.addEventListener('input', () => {
    options.onInput(input.value);
  });

  const setError = (message: string | null): void => {
    error.hidden = message === null;
    error.textContent = message ?? '';
    if (message === null) {
      input.removeAttribute('aria-invalid');
    } else {
      input.setAttribute('aria-invalid', 'true');
    }
  };

  element.append(label, input, error);
  return { element, input, setError };
}
