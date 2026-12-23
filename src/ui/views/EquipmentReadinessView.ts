import { AccessibilityID } from '../accessibility/AccessibilityID';
import {
  primaryButton,
  secondaryButton,
} from '../design-system/components/ActionButton';
import { selectionGroup } from '../design-system/components/SelectionGroup';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { equipmentItemIcon } from '../presentation/equipmentItemIcon';
import { equipmentItemTitle } from '../presentation/equipmentItemTitle';
import { transportModeTitle } from '../presentation/transportModeTitle';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';
import type { EquipmentReadinessViewModel } from '../viewModels/EquipmentReadinessViewModel';

export interface EquipmentReadinessViewOptions {
  readonly viewModel: EquipmentReadinessViewModel;
  readonly onBack: () => void;
  readonly onChangeTransport: () => void;
}

export function equipmentReadinessView(
  options: EquipmentReadinessViewOptions,
): OnboardingScreen {
  const { viewModel } = options;
  const { requiredItems } = viewModel;
  const continueButton = primaryButton({
    title: 'Continue',
    testId: AccessibilityID.primaryAction,
    isEnabled: viewModel.isComplete,
    onClick: () => {
      viewModel.continueTapped();
    },
  });

  return onboardingScaffold({
    screen: AccessibilityID.screen.equipmentReadiness,
    title: 'Check your equipment',
    subtitle: `Confirm the essentials for your ${transportModeTitle(viewModel.transportMode).toLowerCase()} setup.`,
    picture: {
      scene: SceneSubject.parcelWith(requiredItems.map(equipmentItemIcon)),
      inColumn: { kind: 'sceneBehindTitle' },
    },
    onBack: options.onBack,
    content: selectionGroup({
      kind: 'multiple',
      labelledBy: AccessibilityID.screen.equipmentReadiness,
      options: requiredItems.map((item, index) => ({
        title: equipmentItemTitle(item),
        icon: equipmentItemIcon(item),
        testId: AccessibilityID.option(index),
        isSelected: viewModel.isConfirmed(item),
      })),
      onChange: (index) => {
        const item = requiredItems[index];
        if (item === undefined) return;
        viewModel.toggle(item);
        continueButton.disabled = !viewModel.isComplete;
      },
    }),
    buttons: [
      continueButton,
      secondaryButton({
        title: 'Change transport',
        testId: AccessibilityID.secondaryAction,
        onClick: options.onChangeTransport,
      }),
    ],
  });
}
