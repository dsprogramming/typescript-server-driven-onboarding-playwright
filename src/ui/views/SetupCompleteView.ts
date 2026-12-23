import type { CapacityInput } from '../../domain/models/CapacityInput';
import type { DeliveryCapacity } from '../../domain/models/DeliveryCapacity';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Icon } from '../design-system/artwork/Icon';
import { Illustration } from '../design-system/artwork/Illustration';
import { primaryButton } from '../design-system/components/ActionButton';
import { cardStack } from '../design-system/components/CardStack';
import { targetCard } from '../design-system/components/InfoCard';
import { noteText } from '../design-system/components/NoteText';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { countedNoun } from '../presentation/countedNoun';
import { serviceAreaIcon } from '../presentation/serviceAreaIcon';
import { serviceAreaTitle } from '../presentation/serviceAreaTitle';
import { transportModeIcon } from '../presentation/transportModeIcon';
import { transportModeTitle } from '../presentation/transportModeTitle';
import { weeklyHoursSummary } from '../presentation/weeklyHoursSummary';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export interface SetupCompleteViewOptions {
  readonly input: CapacityInput;
  readonly estimate: DeliveryCapacity;
  readonly onPlanAgain: () => void;
}

/** The end of the setup. It replaces every step, so it has no Back control. */
export function setupCompleteView(
  options: SetupCompleteViewOptions,
): OnboardingScreen {
  const { transportMode, serviceArea, weeklyHours } = options.input;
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
    content: cardStack([
      targetCard(
        {
          caption: 'Your weekly target',
          value: countedNoun(options.estimate.estimatedStops, 'stop', 'stops'),
          testId: AccessibilityID.capacityEstimate,
        },
        [
          {
            title: transportModeTitle(transportMode),
            icon: transportModeIcon(transportMode),
          },
          {
            title: serviceAreaTitle(serviceArea),
            icon: serviceAreaIcon(serviceArea),
          },
          { title: weeklyHoursSummary(weeklyHours), icon: Icon.clock },
        ],
      ),
      noteText(
        'Nothing is stored on this device. Planning another week starts again with empty answers.',
      ),
    ]),
    buttons: [
      primaryButton({
        title: 'Plan another week',
        testId: AccessibilityID.primaryAction,
        onClick: options.onPlanAgain,
      }),
    ],
  });
}
