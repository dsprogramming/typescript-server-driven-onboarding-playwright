import type { CapacityInput } from '../../domain/models/CapacityInput';
import type { DeliveryCapacity } from '../../domain/models/DeliveryCapacity';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Illustration } from '../design-system/artwork/Illustration';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { primaryButton } from '../design-system/components/ActionButton';
import { icon } from '../design-system/Icon';
import { countedNoun } from '../presentation/countedNoun';
import { serviceAreaTitle } from '../presentation/serviceAreaTitle';
import { transportModeTitle } from '../presentation/transportModeTitle';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export interface SetupCompleteViewOptions {
  readonly input: CapacityInput;
  readonly estimate: DeliveryCapacity;
  readonly onPlanAgain: () => void;
}

export function setupCompleteView(
  options: SetupCompleteViewOptions,
): OnboardingScreen {
  const content = document.createElement('div');
  content.className = 'completion';

  const seal = icon('seal');
  seal.classList.add('completion-icon');

  const estimateBlock = document.createElement('div');
  estimateBlock.className = 'estimate-block';

  const estimateLabel = document.createElement('p');
  estimateLabel.className = 'estimate-label';
  estimateLabel.textContent = 'Your weekly target';

  const estimate = document.createElement('p');
  estimate.className = 'estimate';
  estimate.textContent = countedNoun(
    options.estimate.estimatedStops,
    'stop',
    'stops',
  );
  estimate.setAttribute('data-testid', AccessibilityID.capacityEstimate);

  estimateBlock.append(estimateLabel, estimate);

  const plan = document.createElement('p');
  plan.className = 'completion__plan';
  plan.textContent =
    `${transportModeTitle(options.input.transportMode)} · ` +
    `${serviceAreaTitle(options.input.serviceArea)} · ` +
    `${options.input.weeklyHours.value.toString()} hours / week`;

  const note = document.createElement('p');
  note.className = 'note';
  note.textContent =
    'Nothing is stored on this device. Planning another week starts again with empty answers.';

  content.append(seal, estimateBlock, plan, note);

  const buttons = [
    primaryButton({
      title: 'Plan another week',
      testId: AccessibilityID.primaryAction,
      onClick: options.onPlanAgain,
    }),
  ];

  return onboardingScaffold({
    screen: AccessibilityID.screen.setupComplete,
    title: "You're ready to deliver",
    subtitle:
      'Your setup is complete. Use this plan as a starting point for the week ahead.',
    picture: {
      scene: SceneSubject.ready,
      inColumn: {
        kind: 'illustration',
        illustration: Illustration.ready,
        placement: 'aboveTitle',
      },
    },
    density: 'compact',
    content,
    buttons,
  });
}
