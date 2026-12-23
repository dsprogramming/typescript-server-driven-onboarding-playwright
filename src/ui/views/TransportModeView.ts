import type { TransportMode } from '../../domain/models/TransportMode';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { transportModeIcon } from '../presentation/transportModeIcon';
import { transportModeScene } from '../presentation/transportModeScene';
import { transportModeTitle } from '../presentation/transportModeTitle';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';
import { choiceView } from './ChoiceView';

export function transportModeView(
  viewModel: ChoiceViewModel<TransportMode>,
  onBack: () => void,
): OnboardingScreen {
  return choiceView({
    screen: AccessibilityID.screen.transportMode,
    title: 'Choose your transport',
    subtitle: 'Select the option you expect to use for most deliveries.',
    viewModel,
    label: transportModeTitle,
    icon: transportModeIcon,
    picture: (selected) => ({
      scene: transportModeScene(selected),
      inColumn: { kind: 'sceneBehindTitle' },
    }),
    onBack,
  });
}
