import type { ServiceArea } from '../../domain/models/ServiceArea';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Illustration } from '../design-system/artwork/Illustration';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { serviceAreaIcon } from '../presentation/serviceAreaIcon';
import { serviceAreaTitle } from '../presentation/serviceAreaTitle';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';
import { choiceView } from './ChoiceView';

export function serviceAreaView(
  viewModel: ChoiceViewModel<ServiceArea>,
  onBack: () => void,
): OnboardingScreen {
  return choiceView({
    screen: AccessibilityID.screen.serviceArea,
    title: 'Choose a service area',
    subtitle:
      'Pick the environment where you would prefer to receive delivery offers.',
    viewModel,
    label: serviceAreaTitle,
    icon: serviceAreaIcon,
    picture: () => ({
      scene: SceneSubject.town,
      inColumn: {
        kind: 'illustration',
        illustration: Illustration.serviceArea,
        placement: 'aboveButtons',
      },
    }),
    onBack,
  });
}
