import { AccessibilityID } from '../accessibility/AccessibilityID';
import { primaryButton } from '../design-system/Button';
import { onboardingScaffold } from '../design-system/OnboardingScaffold';
import { selectionMark } from '../design-system/SelectionMark';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';

export interface ChoiceViewOptions<Option> {
  readonly screen: string;
  readonly title: string;
  readonly subtitle: string;
  readonly viewModel: ChoiceViewModel<Option>;
  readonly label: (option: Option) => string;
}

export function choiceView<Option>(
  options: ChoiceViewOptions<Option>,
): HTMLElement {
  const continueButton = primaryButton({
    title: 'Continue',
    testId: AccessibilityID.primaryAction,
    isEnabled: options.viewModel.selected !== null,
    onClick: () => {
      options.viewModel.continueTapped();
    },
  });

  const group = document.createElement('div');
  group.className = 'option-group';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-labelledby', options.screen);

  const groupName = `${options.screen}-choice`;
  const selectedOption = options.viewModel.selected;
  const hasSelectedOption =
    selectedOption !== null &&
    options.viewModel.options.includes(selectedOption);
  options.viewModel.options.forEach((option, index) => {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = groupName;
    input.className = 'option__input';
    input.checked = options.viewModel.selected === option;
    input.tabIndex =
      (hasSelectedOption ? selectedOption === option : index === 0)
        ? 0
        : -1;
    input.addEventListener('change', () => {
      options.viewModel.select(option);
      for (const radio of group.querySelectorAll<HTMLInputElement>(
        'input[type="radio"]',
      )) {
        radio.tabIndex = radio.checked ? 0 : -1;
      }
      continueButton.disabled = false;
    });

    const label = document.createElement('label');
    label.className = 'option';
    label.setAttribute('data-testid', AccessibilityID.option(index));

    const text = document.createElement('span');
    text.className = 'option__label';
    text.textContent = options.label(option);

    label.append(input, text, selectionMark());
    group.append(label);
  });

  const footer = document.createElement('div');
  footer.className = 'button-stack';
  footer.append(continueButton);

  return onboardingScaffold({
    screen: options.screen,
    title: options.title,
    subtitle: options.subtitle,
    content: group,
    footer,
  });
}
