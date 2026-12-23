import type { CapacityInput } from '../../domain/models/CapacityInput';
import type { DeliveryCapacity } from '../../domain/models/DeliveryCapacity';
import type { EquipmentReadiness } from '../../domain/models/EquipmentReadiness';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Icon } from '../design-system/artwork/Icon';
import { Illustration } from '../design-system/artwork/Illustration';
import {
  primaryButton,
  secondaryButton,
} from '../design-system/components/ActionButton';
import { cardStack } from '../design-system/components/CardStack';
import { highlightCard } from '../design-system/components/HighlightCard';
import { summaryCard } from '../design-system/components/InfoCard';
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

export interface CapacitySummaryViewOptions {
  readonly input: CapacityInput;
  readonly equipmentReadiness: EquipmentReadiness;
  readonly estimate: DeliveryCapacity;
  readonly onBack: () => void;
  readonly onFinish: () => void;
  readonly onStartOver: () => void;
}

export function capacitySummaryView(
  options: CapacitySummaryViewOptions,
): OnboardingScreen {
  const { transportMode, serviceArea, weeklyHours } = options.input;
  return onboardingScaffold({
    screen: AccessibilityID.screen.capacitySummary,
    title: 'Your delivery plan',
    subtitle:
      'A simple operating estimate based on the choices in this setup.',
    // The card with the estimate has the parcel, so one column needs no other picture.
    picture: { scene: SceneSubject.parcelWith([]), inColumn: { kind: 'none' } },
    density: 'tight',
    onBack: options.onBack,
    content: cardStack([
      highlightCard(
        {
          caption: 'Estimated weekly capacity',
          value: countedNoun(options.estimate.estimatedStops, 'stop', 'stops'),
          testId: AccessibilityID.capacityEstimate,
        },
        Illustration.parcel,
      ),
      summaryCard([
        {
          label: 'Transport',
          value: transportModeTitle(transportMode),
          icon: transportModeIcon(transportMode),
        },
        {
          label: 'Equipment',
          value: `${countedNoun(options.equipmentReadiness.confirmedCount, 'item', 'items')} ready`,
          icon: Icon.bag,
        },
        {
          label: 'Area',
          value: serviceAreaTitle(serviceArea),
          icon: serviceAreaIcon(serviceArea),
        },
        {
          label: 'Availability',
          value: weeklyHoursSummary(weeklyHours),
          icon: Icon.clock,
        },
      ]),
      noteText(
        'This planning estimate is not a guarantee. Actual capacity varies with demand, distance, traffic, and pickup times.',
      ),
    ]),
    buttons: [
      primaryButton({
        title: 'Finish setup',
        testId: AccessibilityID.primaryAction,
        onClick: options.onFinish,
      }),
      secondaryButton({
        title: 'Start over',
        testId: AccessibilityID.secondaryAction,
        onClick: options.onStartOver,
      }),
    ],
  });
}
