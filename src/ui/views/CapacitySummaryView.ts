import type { CapacityInput } from '../../domain/models/CapacityInput';
import type { DeliveryCapacity } from '../../domain/models/DeliveryCapacity';
import type { EquipmentReadiness } from '../../domain/models/EquipmentReadiness';
import { AccessibilityID } from '../accessibility/AccessibilityID';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { primaryButton, secondaryButton } from '../design-system/components/ActionButton';
import { countedNoun } from '../presentation/countedNoun';
import { serviceAreaTitle } from '../presentation/serviceAreaTitle';
import { transportModeTitle } from '../presentation/transportModeTitle';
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

function summaryRow(label: string, value: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'summary-row';

  const term = document.createElement('dt');
  term.textContent = label;

  const description = document.createElement('dd');
  description.textContent = value;

  row.append(term, description);
  return row;
}

export function capacitySummaryView(
  options: CapacitySummaryViewOptions,
): OnboardingScreen {
  const content = document.createElement('div');
  content.className = 'summary';

  const estimateBlock = document.createElement('div');
  estimateBlock.className = 'estimate-block';

  const estimateLabel = document.createElement('p');
  estimateLabel.className = 'estimate-label';
  estimateLabel.textContent = 'Estimated weekly capacity';

  const estimate = document.createElement('p');
  estimate.className = 'estimate';
  estimate.textContent = countedNoun(
    options.estimate.estimatedStops,
    'stop',
    'stops',
  );
  estimate.setAttribute('data-testid', AccessibilityID.capacityEstimate);

  estimateBlock.append(estimateLabel, estimate);

  const divider = document.createElement('hr');
  divider.className = 'divider';

  const rows = document.createElement('dl');
  rows.className = 'summary-list';
  rows.append(
    summaryRow(
      'Transport',
      transportModeTitle(options.input.transportMode),
    ),
    summaryRow(
      'Equipment',
      `${countedNoun(options.equipmentReadiness.confirmedCount, 'item', 'items')} ready`,
    ),
    summaryRow('Area', serviceAreaTitle(options.input.serviceArea)),
    summaryRow(
      'Availability',
      `${options.input.weeklyHours.value.toString()} hours / week`,
    ),
  );

  const note = document.createElement('p');
  note.className = 'note';
  note.textContent =
    'This planning estimate is not a guarantee. Actual capacity varies with demand, distance, traffic, and pickup times.';

  content.append(estimateBlock, divider, rows, note);

  const buttons = [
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
  ];

  return onboardingScaffold({
    screen: AccessibilityID.screen.capacitySummary,
    title: 'Your delivery plan',
    subtitle:
      'A simple operating estimate based on the choices in this setup.',
    picture: { scene: SceneSubject.parcelWith([]), inColumn: { kind: 'none' } },
    density: 'tight',
    onBack: options.onBack,
    content,
    buttons,
  });
}
