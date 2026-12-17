import { AccessibilityID } from '../accessibility/AccessibilityID';
import { primaryButton } from '../design-system/Button';
import { formField } from '../design-system/FormField';
import { onboardingScaffold } from '../design-system/OnboardingScaffold';
import { weeklyHoursErrorMessage } from '../presentation/weeklyHoursErrorMessage';
import type { WeeklyHoursViewModel } from '../viewModels/WeeklyHoursViewModel';

export function weeklyHoursView(
  viewModel: WeeklyHoursViewModel,
): HTMLElement {
  const field = formField({
    id: 'weekly-hours',
    title: 'Hours per week',
    placeholder: 'For example, 20',
    initialValue: viewModel.input,
    inputMode: 'decimal',
    onInput: (value) => {
      viewModel.inputChanged(value);
    },
  });
  field.input.addEventListener('input', () => {
    field.setError(null);
  });

  const continueButton = primaryButton({
    title: 'Continue',
    testId: AccessibilityID.primaryAction,
    onClick: () => {
      viewModel.continueTapped();
      const error = viewModel.error;
      if (error !== null) {
        field.setError(weeklyHoursErrorMessage(error));
        field.input.focus();
      }
    },
  });

  const footer = document.createElement('div');
  footer.className = 'button-stack';
  footer.append(continueButton);

  return onboardingScaffold({
    screen: AccessibilityID.screen.weeklyHours,
    title: 'Set your weekly availability',
    subtitle:
      'Use the time you expect to be actively accepting and completing deliveries.',
    content: field.element,
    footer,
  });
}
