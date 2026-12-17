import { AccessibilityID } from '../accessibility/AccessibilityID';
import { primaryButton, secondaryButton } from '../design-system/Button';
import { icon } from '../design-system/Icon';
import { onboardingScaffold } from '../design-system/OnboardingScaffold';
import { selectionMark } from '../design-system/SelectionMark';
import { equipmentItemIconName } from '../presentation/equipmentItemIconName';
import { equipmentItemTitle } from '../presentation/equipmentItemTitle';
import { transportModeTitle } from '../presentation/transportModeTitle';
import type { EquipmentReadinessViewModel } from '../viewModels/EquipmentReadinessViewModel';

export interface EquipmentReadinessViewOptions {
  readonly viewModel: EquipmentReadinessViewModel;
  readonly onChangeTransport: () => void;
}

export function equipmentReadinessView(
  options: EquipmentReadinessViewOptions,
): HTMLElement {
  const viewModel = options.viewModel;

  const continueButton = primaryButton({
    title: 'Continue',
    testId: AccessibilityID.primaryAction,
    isEnabled: viewModel.isComplete,
    onClick: () => {
      viewModel.continueTapped();
    },
  });

  const group = document.createElement('div');
  group.className = 'option-group';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-labelledby', AccessibilityID.screen.equipmentReadiness);

  viewModel.requiredItems.forEach((item, index) => {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.tabIndex = 0;
    input.className = 'option__input';
    input.checked = viewModel.isConfirmed(item);
    input.addEventListener('change', () => {
      viewModel.toggle(item);
      continueButton.disabled = !viewModel.isComplete;
    });

    const label = document.createElement('label');
    label.className = 'option';
    label.setAttribute('data-testid', AccessibilityID.option(index));

    const glyph = document.createElement('span');
    glyph.className = 'option__glyph';
    glyph.append(icon(equipmentItemIconName(item)));

    const text = document.createElement('span');
    text.className = 'option__label';
    text.textContent = equipmentItemTitle(item);

    label.append(input, glyph, text, selectionMark());
    group.append(label);
  });

  const footer = document.createElement('div');
  footer.className = 'button-stack';
  footer.append(
    continueButton,
    secondaryButton({
      title: 'Change transport',
      testId: AccessibilityID.secondaryAction,
      onClick: options.onChangeTransport,
    }),
  );

  return onboardingScaffold({
    screen: AccessibilityID.screen.equipmentReadiness,
    title: 'Check your equipment',
    subtitle: `Confirm the essentials for your ${transportModeTitle(viewModel.transportMode).toLowerCase()} setup.`,
    content: group,
    footer,
  });
}
