import { AccessibilityID } from '../accessibility/AccessibilityID';
import type { ServiceArea } from '../../domain/models/ServiceArea';
import { serviceAreaTitle } from '../presentation/serviceAreaTitle';
import type { ChoiceViewModel } from '../viewModels/ChoiceViewModel';
import { choiceView } from './ChoiceView';

export function serviceAreaView(
  viewModel: ChoiceViewModel<ServiceArea>,
): HTMLElement {
  return choiceView({
    screen: AccessibilityID.screen.serviceArea,
    title: 'Choose a service area',
    subtitle:
      'Pick the environment where you would prefer to receive delivery offers.',
    viewModel,
    label: serviceAreaTitle,
  });
}
