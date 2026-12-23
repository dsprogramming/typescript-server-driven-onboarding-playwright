import { Icon } from '../artwork/Icon';
import { iconElement } from '../artwork/iconElement';
import { decoration, element } from '../element';
import { iconCircle } from './IconCircle';

export interface SelectionOption {
  readonly title: string;
  readonly icon: Icon;
  readonly testId: string;
  readonly isSelected: boolean;
}

export interface SelectionGroupOptions {
  /** `single` is a choice of one, with radio buttons; `multiple` is a list to confirm, with checkboxes. */
  readonly kind: 'single' | 'multiple';
  /** The id of the heading that names the group. */
  readonly labelledBy: string;
  readonly options: readonly SelectionOption[];
  readonly onChange: (index: number) => void;
}

const nativeControl = {
  single: { groupRole: 'radiogroup', inputType: 'radio' },
  multiple: { groupRole: 'group', inputType: 'checkbox' },
} as const;

function selectionCard(
  option: SelectionOption,
  input: HTMLInputElement,
): HTMLLabelElement {
  return element('label', {
    className: 'selection-card',
    testId: option.testId,
    children: [
      input,
      iconCircle(option.icon, 'large'),
      element('span', {
        className: 'selection-card__title',
        text: option.title,
      }),
      decoration('selection-mark', [iconElement(Icon.check)]),
    ],
  });
}

/** Selectable cards around native radio buttons or checkboxes, which bring the roles, the arrow keys, and the state. */
export function selectionGroup(options: SelectionGroupOptions): HTMLDivElement {
  const { groupRole, inputType } = nativeControl[options.kind];
  const inputs = options.options.map((option) => {
    const input = element('input', { className: 'selection-card__input' });
    input.type = inputType;
    input.name = `${options.labelledBy}-choice`;
    input.checked = option.isSelected;
    return input;
  });

  // A choice of one is one stop for Tab: the selected card, or the first one before there is a selection.
  const updateTabStops = (): void => {
    const selected = inputs.findIndex((input) => input.checked);
    inputs.forEach((input, index) => {
      const isTabStop =
        options.kind === 'multiple' || index === Math.max(selected, 0);
      input.tabIndex = isTabStop ? 0 : -1;
    });
  };
  updateTabStops();

  inputs.forEach((input, index) => {
    input.addEventListener('change', () => {
      updateTabStops();
      options.onChange(index);
    });
  });

  return element('div', {
    className: 'selection-group',
    attributes: { role: groupRole, 'aria-labelledby': options.labelledBy },
    children: options.options.flatMap((option, index) => {
      const input = inputs[index];
      return input === undefined ? [] : [selectionCard(option, input)];
    }),
  });
}
