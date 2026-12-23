import { AccessibilityID } from '../accessibility/AccessibilityID';
import type { Icon } from '../design-system/artwork/Icon';
import { primaryButton } from '../design-system/components/ActionButton';
import { selectionGroup } from '../design-system/components/SelectionGroup';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
import type { ScreenPicture } from '../scaffold/ScreenPicture';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';

export interface ChoiceViewOptions<Option> {
  readonly screen: string;
  readonly title: string;
  readonly subtitle: string;
  readonly viewModel: ChoiceViewModel<Option>;
  readonly label: (option: Option) => string;
  readonly icon: (option: Option) => Icon;
  /** The picture for an answer, or for no answer yet. */
  readonly picture: (selected: Option | null) => ScreenPicture;
  readonly onBack: () => void;
}

export function choiceView<Option>(
  options: ChoiceViewOptions<Option>,
): OnboardingScreen {
  const { viewModel } = options;
  const continueButton = primaryButton({
    title: 'Continue',
    testId: AccessibilityID.primaryAction,
    isEnabled: viewModel.selected !== null,
    onClick: () => {
      viewModel.continueTapped();
    },
  });

  const scaffold = onboardingScaffold({
    screen: options.screen,
    title: options.title,
    subtitle: options.subtitle,
    picture: options.picture(viewModel.selected),
    onBack: options.onBack,
    content: selectionGroup({
      kind: 'single',
      labelledBy: options.screen,
      options: viewModel.options.map((option, index) => ({
        title: options.label(option),
        icon: options.icon(option),
        testId: AccessibilityID.option(index),
        isSelected: viewModel.selected === option,
      })),
      onChange: (index) => {
        const option = viewModel.options[index];
        if (option === undefined) return;
        viewModel.select(option);
        scaffold.setPicture(options.picture(option));
        continueButton.disabled = false;
      },
    }),
    buttons: [continueButton],
  });
  return scaffold;
}
