import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Icon } from '../design-system/artwork/Icon';
import { Illustration } from '../design-system/artwork/Illustration';
import { primaryButton } from '../design-system/components/ActionButton';
import { formField } from '../design-system/components/FormField';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { weeklyHoursErrorMessage } from '../presentation/weeklyHoursErrorMessage';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
import type { ScreenPicture } from '../scaffold/ScreenPicture';
import type { WeeklyHoursViewModel } from '../viewModels/WeeklyHoursViewModel';

const picture: ScreenPicture = {
  scene: SceneSubject.clock,
  inColumn: {
    kind: 'illustration',
    illustration: Illustration.availability,
    placement: 'inFreeSpace',
  },
};

export function weeklyHoursView(
  viewModel: WeeklyHoursViewModel,
  onBack: () => void,
): OnboardingScreen {
  const field = formField({
    id: 'weekly-hours',
    title: 'Hours per week',
    icon: Icon.clock,
    placeholder: 'For example, 20',
    initialValue: viewModel.input,
    inputMode: 'decimal',
    onInput: (value) => {
      viewModel.inputChanged(value);
      field.setError(null);
    },
  });

  const scaffold = onboardingScaffold({
    screen: AccessibilityID.screen.weeklyHours,
    title: 'Set your weekly availability',
    subtitle:
      'Use the time you expect to be actively accepting and completing deliveries.',
    picture,
    onBack,
    content: field.element,
    keepsVisible: field.element,
    buttons: [
      primaryButton({
        title: 'Continue',
        testId: AccessibilityID.primaryAction,
        onClick: () => {
          viewModel.continueTapped();
          if (viewModel.error === null) return;
          field.setError(weeklyHoursErrorMessage(viewModel.error));
          field.input.focus();
        },
      }),
    ],
  });

  // The clock leaves while the person types, because an on-screen keyboard needs its room.
  field.input.addEventListener('focus', () => {
    scaffold.setPicture({ ...picture, inColumn: { kind: 'none' } });
  });
  field.input.addEventListener('blur', () => {
    scaffold.setPicture(picture);
  });
  return scaffold;
}
