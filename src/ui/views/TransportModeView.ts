import { AccessibilityID } from '../accessibility/AccessibilityID';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { transportModeScene } from '../presentation/transportModeScene';
import type { TransportMode } from '../../domain/models/TransportMode';
import { transportModeTitle } from '../presentation/transportModeTitle';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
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
    picture: (selected) => ({
      scene:
        selected === null
          ? SceneSubject.parcelWith([])
          : transportModeScene(selected),
      inColumn: { kind: 'sceneBehindTitle' },
    }),
    onBack,
  });
}
