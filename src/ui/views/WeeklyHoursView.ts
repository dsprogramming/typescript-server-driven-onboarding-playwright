import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Illustration } from '../design-system/artwork/Illustration';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { primaryButton } from '../design-system/components/ActionButton';
import { formField } from '../design-system/FormField';
import type { ScreenPicture } from '../scaffold/ScreenPicture';
import { weeklyHoursErrorMessage } from '../presentation/weeklyHoursErrorMessage';
import type { WeeklyHoursViewModel } from '../viewModels/WeeklyHoursViewModel';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export function weeklyHoursView(
  viewModel: WeeklyHoursViewModel,
  onBack: () => void,
): OnboardingScreen {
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

  const buttons = [continueButton];

  const picture: ScreenPicture = {
    scene: SceneSubject.clock,
    inColumn: {
      kind: 'illustration',
      illustration: Illustration.availability,
      placement: 'inFreeSpace',
    },
  };
  const scaffold = onboardingScaffold({
    screen: AccessibilityID.screen.weeklyHours,
    title: 'Set your weekly availability',
    subtitle:
      'Use the time you expect to be actively accepting and completing deliveries.',
    picture,
    onBack,
    content: field.element,
    buttons,
    keepsVisible: field.element,
  });

  // The clock leaves while the person types, as an on-screen keyboard needs its room.
  field.input.addEventListener('focus', () => {
    scaffold.setPicture({ ...picture, inColumn: { kind: 'none' } });
  });
  field.input.addEventListener('blur', () => {
    scaffold.setPicture(picture);
  });
  return scaffold;
}
